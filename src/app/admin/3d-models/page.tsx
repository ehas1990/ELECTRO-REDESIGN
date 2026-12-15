"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Box,
  CheckCircle2,
  ExternalLink,
  Link2,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { PRODUCTS } from "@/data/catalog";
import { Product3DModelViewer } from "@/components/product/Product3DModelViewer";
import { resolveProduct3DModel } from "@/lib/product3d";

export default function Admin3DModelsPage() {
  const [modelsMap, setModelsMap] = useState<Record<string, string>>({});
  const [selectedSlug, setSelectedSlug] = useState(PRODUCTS[0]?.slug ?? "");
  const [search, setSearch] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/models")
      .then((r) => r.json())
      .then((data: { models?: Record<string, string> }) => {
        if (data.models) setModelsMap(data.models);
      })
      .catch(() => undefined);
  }, []);

  const selectedProduct = useMemo(
    () => PRODUCTS.find((p) => p.slug === selectedSlug) ?? PRODUCTS[0],
    [selectedSlug]
  );

  const activeModelUrl = useMemo(() => {
    if (!selectedProduct) return undefined;
    return modelsMap[selectedProduct.slug] ?? resolveProduct3DModel(selectedProduct);
  }, [modelsMap, selectedProduct]);

  useEffect(() => {
    setUrlInput(activeModelUrl ?? "");
    setFeedback(null);
  }, [selectedSlug, activeModelUrl]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  }, [search]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedProduct) return;

    setBusy(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("slug", selectedProduct.slug);
      fd.append("file", file);

      const res = await fetch("/api/models", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error ?? "Upload failed." });
      } else {
        setModelsMap(data.models ?? {});
        setFeedback({
          type: "ok",
          text: `Uploaded and assigned 3D model to ${selectedProduct.name}.`,
        });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error while uploading." });
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleSaveUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: selectedProduct.slug,
          modelUrl: urlInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error ?? "Failed to save URL." });
      } else {
        setModelsMap(data.models ?? {});
        setFeedback({
          type: "ok",
          text: `Saved 3D model URL for ${selectedProduct.name}.`,
        });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error while saving URL." });
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    if (!selectedProduct) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/models?slug=${encodeURIComponent(selectedProduct.slug)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (res.ok) {
        setModelsMap(data.models ?? {});
        setUrlInput("");
        setFeedback({
          type: "ok",
          text: `Removed 3D model from ${selectedProduct.name}.`,
        });
      }
    } catch {
      setFeedback({ type: "err", text: "Failed to remove model." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-electro py-10 sm:py-14">
      <div className="mb-8 pb-6 border-b border-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="label-text inline-block rounded-full bg-accent px-3 py-1 text-primary border border-primary/20 mb-2">
            Product 3D Asset Manager
          </span>
          <h1 className="heading-section">Manage Product 3D Models</h1>
          <p className="body-text text-secondary/75">
            Upload GLB/GLTF files or assign model URLs per product and preview
            them live.
          </p>
        </div>
        <Link href="/shop" className="btn-outline py-2.5 px-4 shrink-0">
          Back to Storefront
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Product List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary/50" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="input-field ps-10"
            />
          </div>

          <div className="max-h-[560px] overflow-y-auto space-y-2 pe-1">
            {filteredProducts.map((p) => {
              const hasModel = Boolean(modelsMap[p.slug] ?? resolveProduct3DModel(p));
              const active = p.slug === selectedProduct?.slug;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedSlug(p.slug)}
                  className={`w-full flex items-center gap-3 rounded-2xl border p-3 text-start transition-colors cursor-pointer ${
                    active
                      ? "border-primary bg-accent"
                      : "border-border bg-background hover:bg-surface"
                  }`}
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-surface border border-border">
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="small-text font-semibold text-secondary truncate">
                      {p.name}
                    </p>
                    <p className="small-text text-secondary/60">{p.brand}</p>
                  </div>
                  <span
                    className={`label-text shrink-0 rounded-full px-2.5 py-1 ${
                      hasModel
                        ? "bg-primary text-background"
                        : "bg-surface text-secondary/60 border border-border"
                    }`}
                  >
                    {hasModel ? "3D Ready" : "No 3D"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Upload / URL / Live 3D Preview */}
        {selectedProduct && (
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl border border-border bg-surface p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="small-text text-primary font-medium">
                    {selectedProduct.brand} · {selectedProduct.categoryName}
                  </p>
                  <h2 className="heading-card">{selectedProduct.name}</h2>
                </div>
                <Link
                  href={`/product/${selectedProduct.slug}`}
                  className="btn-outline py-2 px-4"
                >
                  <span>View Product</span>
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>

              {/* Upload GLB/GLTF */}
              <div className="rounded-2xl border border-dashed border-border bg-background p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                    <Box className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="small-text font-semibold text-secondary">
                      Upload GLB / GLTF File
                    </p>
                    <p className="small-text text-secondary/65">
                      Saves to /public/models/{selectedProduct.slug}.glb
                    </p>
                  </div>
                </div>
                <label className="btn-primary py-2.5 px-4 cursor-pointer shrink-0">
                  <Upload className="h-4 w-4" />
                  <span>{busy ? "Uploading..." : "Choose File"}</span>
                  <input
                    type="file"
                    accept=".glb,.gltf"
                    disabled={busy}
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {/* Or Assign URL */}
              <form onSubmit={handleSaveUrl} className="space-y-2">
                <label className="label-text block text-secondary">
                  Or Enter 3D Model URL (.glb / .gltf)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Link2 className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary/50" />
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="/models/product.glb or https://.../model.glb"
                      className="input-field ps-10"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-secondary py-2.5 px-5 shrink-0"
                  >
                    Save URL
                  </button>
                  {activeModelUrl && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleRemove}
                      aria-label="Remove 3D model"
                      className="btn-outline py-2.5 px-4 text-primary border-primary/30 hover:bg-accent shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </form>

              {feedback && (
                <p
                  className={`flex items-center gap-2 small-text font-medium ${
                    feedback.type === "ok" ? "text-secondary" : "text-primary"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span>{feedback.text}</span>
                </p>
              )}
            </div>

            {/* Live Interactive 3D Preview */}
            <div className="aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-surface">
              <Product3DModelViewer
                modelUrl={activeModelUrl}
                fallbackImage={selectedProduct.image}
                productName={selectedProduct.name}
                language="en"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
