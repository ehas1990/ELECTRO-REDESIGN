import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import {
  getModelsDir,
  readModelsManifest,
  writeModelsManifest,
} from "@/lib/modelsManifest";

const ALLOWED_EXT = /\.(glb|gltf)$/i;
const SAFE_SLUG = /^[a-z0-9-]+$/i;

export async function GET() {
  const manifest = await readModelsManifest();
  return NextResponse.json({ models: manifest });
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";
    const manifest = await readModelsManifest();

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const slug = String(formData.get("slug") ?? "").trim();
      const file = formData.get("file");

      if (!slug || !SAFE_SLUG.test(slug)) {
        return NextResponse.json(
          { error: "Invalid product identifier." },
          { status: 400 }
        );
      }
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "Please select a .glb or .gltf file." },
          { status: 400 }
        );
      }
      if (!ALLOWED_EXT.test(file.name)) {
        return NextResponse.json(
          { error: "Only .glb and .gltf 3D model formats are supported." },
          { status: 400 }
        );
      }

      const ext = path.extname(file.name).toLowerCase();
      const fileName = `${slug}${ext}`;
      const modelsDir = getModelsDir();
      await fs.mkdir(modelsDir, { recursive: true });

      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(path.join(modelsDir, fileName), buffer);

      const modelUrl = `/models/${fileName}?v=${Date.now()}`;
      manifest[slug] = modelUrl;
      await writeModelsManifest(manifest);

      return NextResponse.json({ ok: true, slug, modelUrl, models: manifest });
    }

    const body = (await req.json()) as { slug?: string; modelUrl?: string };
    const slug = String(body.slug ?? "").trim();
    const modelUrl = String(body.modelUrl ?? "").trim();

    if (!slug || !SAFE_SLUG.test(slug)) {
      return NextResponse.json(
        { error: "Invalid product identifier." },
        { status: 400 }
      );
    }
    if (!modelUrl || !/\.(glb|gltf)(\?.*)?$/i.test(modelUrl)) {
      return NextResponse.json(
        { error: "Please enter a valid .glb or .gltf model URL." },
        { status: 400 }
      );
    }

    manifest[slug] = modelUrl;
    await writeModelsManifest(manifest);

    return NextResponse.json({ ok: true, slug, modelUrl, models: manifest });
  } catch (err) {
    console.error("[/api/models POST]", err);
    return NextResponse.json(
      { error: "Failed to save 3D model." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = String(searchParams.get("slug") ?? "").trim();

    if (!slug || !SAFE_SLUG.test(slug)) {
      return NextResponse.json(
        { error: "Invalid product identifier." },
        { status: 400 }
      );
    }

    const manifest = await readModelsManifest();
    const existingUrl = manifest[slug];

    if (existingUrl && existingUrl.startsWith("/models/")) {
      const cleanName = existingUrl.split("?")[0].replace("/models/", "");
      const filePath = path.join(getModelsDir(), cleanName);
      await fs.unlink(filePath).catch(() => undefined);
    }

    delete manifest[slug];
    await writeModelsManifest(manifest);

    return NextResponse.json({ ok: true, slug, models: manifest });
  } catch (err) {
    console.error("[/api/models DELETE]", err);
    return NextResponse.json(
      { error: "Failed to remove 3D model." },
      { status: 500 }
    );
  }
}
