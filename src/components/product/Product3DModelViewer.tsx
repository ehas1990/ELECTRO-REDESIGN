"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  AlertCircle,
  Box,
  Expand,
  Loader2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
} from "lucide-react";

interface Product3DModelViewerProps {
  modelUrl?: string;
  fallbackImage: string;
  productName: string;
  language: "en" | "ar";
}

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function Product3DModelViewer({
  modelUrl,
  fallbackImage,
  productName,
  language,
}: Product3DModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const defaultCameraPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.4, 3));
  const lerpTargetPosRef = useRef<THREE.Vector3 | null>(null);

  const [webglSupported, setWebglSupported] = useState(true);
  const [loading, setLoading] = useState(Boolean(modelUrl));
  const [progress, setProgress] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setWebglSupported(checkWebGLSupport());
  }, []);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!modelUrl || !webglSupported) {
      setLoading(false);
      setLoadError(false);
      return;
    }

    const host = canvasHostRef.current;
    if (!host) return;

    setLoading(true);
    setLoadError(false);
    setProgress(0);

    const width = host.clientWidth || 600;
    const height = host.clientHeight || 450;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglSupported(false);
      setLoading(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 200);
    camera.position.copy(defaultCameraPosRef.current);
    cameraRef.current = camera;

    const hemiLight = new THREE.HemisphereLight(0xfafaf8, 0x171717, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfafaf8, 0.7);
    rimLight.position.set(-4, 3, -4);
    scene.add(rimLight);

    const shadowPlaneGeo = new THREE.PlaneGeometry(20, 20);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.14 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.enableZoom = true;
    controls.minPolarAngle = 0.05;
    controls.maxPolarAngle = Math.PI - 0.05;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.8;
    controls.addEventListener("start", () => {
      lerpTargetPosRef.current = null;
    });
    controlsRef.current = controls;

    const loader = new GLTFLoader();
    loader.setCrossOrigin("anonymous");
    let disposed = false;
    let loadedModel: THREE.Object3D | null = null;

    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        loadedModel = gltf.scene;

        loadedModel.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });

        const box = new THREE.Box3().setFromObject(loadedModel);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;

        loadedModel.position.sub(center);
        shadowPlane.position.y = -size.y / 2 - 0.02;
        scene.add(loadedModel);

        const fovRad = (camera.fov * Math.PI) / 180;
        const fitDist = (maxDim / 2 / Math.tan(fovRad / 2)) * 1.45;

        defaultCameraPosRef.current.set(0, maxDim * 0.18, fitDist);
        camera.position.copy(defaultCameraPosRef.current);
        camera.near = Math.max(0.01, fitDist / 100);
        camera.far = fitDist * 40;
        camera.updateProjectionMatrix();

        controls.minDistance = fitDist * 0.45;
        controls.maxDistance = fitDist * 3.0;
        controls.target.set(0, 0, 0);
        controls.update();

        setLoading(false);
        setLoadError(false);
      },
      (xhr) => {
        if (disposed) return;
        if (xhr.total > 0) {
          setProgress(Math.min(100, Math.round((xhr.loaded / xhr.total) * 100)));
        }
      },
      () => {
        if (disposed) return;
        setLoading(false);
        setLoadError(true);
      }
    );

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = entry.contentRect.width;
      const h = entry.contentRect.height;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(host);

    let rafId = 0;
    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);

      if (lerpTargetPosRef.current) {
        camera.position.lerp(lerpTargetPosRef.current, 0.12);
        if (camera.position.distanceTo(lerpTargetPosRef.current) < 0.01) {
          camera.position.copy(lerpTargetPosRef.current);
          lerpTargetPosRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      controlsRef.current = null;
      cameraRef.current = null;
      lerpTargetPosRef.current = null;

      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();

      if (loadedModel) {
        loadedModel.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            mats.forEach((m) => {
              if (!m) return;
              for (const val of Object.values(m)) {
                if (val instanceof THREE.Texture) val.dispose();
              }
              m.dispose();
            });
          }
        });
      }
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelUrl, webglSupported, retryCount]);

  const handleZoom = useCallback((factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
    const nextLen = Math.max(
      ctrl.minDistance,
      Math.min(ctrl.maxDistance, dir.length() * factor)
    );
    dir.setLength(nextLen);
    lerpTargetPosRef.current = ctrl.target.clone().add(dir);
  }, []);

  const handleReset = useCallback(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    setAutoRotate(false);
    ctrl.target.set(0, 0, 0);
    lerpTargetPosRef.current = defaultCameraPosRef.current.clone();
  }, []);

  const handleDoubleClick = useCallback(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const currentDist = cam.position.distanceTo(ctrl.target);
    const defaultDist = defaultCameraPosRef.current.length();
    if (currentDist < defaultDist * 0.8) {
      handleReset();
    } else {
      handleZoom(0.72);
    }
  }, [handleReset, handleZoom]);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore fullscreen permission errors
    }
  }, []);

  // Unsupported browser fallback
  if (!webglSupported) {
    return (
      <div className="relative h-full w-full flex items-center justify-center bg-surface p-6 text-center">
        <Image
          src={fallbackImage}
          alt={productName}
          fill
          sizes="(max-width: 1023px) 100vw, 50vw"
          className="object-cover opacity-20 pointer-events-none"
        />
        <div className="relative z-10 max-w-sm rounded-2xl border border-border bg-background/95 p-6 space-y-2 shadow-sm">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
            <Box className="h-5 w-5" />
          </div>
          <h3 className="heading-sub">
            {language === "ar"
              ? "المتصفح لا يدعم العرض ثلاثي الأبعاد"
              : "3D View Not Supported"}
          </h3>
          <p className="small-text text-secondary/75">
            {language === "ar"
              ? "يرجى استخدام متصفح حديث يدعم WebGL لعرض النموذج التفاعلي."
              : "Your browser does not support WebGL rendering. Please view the product photos instead."}
          </p>
        </div>
      </div>
    );
  }

  // Missing model state -> clean "3D Preview Coming Soon"
  if (!modelUrl) {
    return (
      <div className="relative h-full w-full flex items-center justify-center bg-surface p-6 text-center">
        <Image
          src={fallbackImage}
          alt={productName}
          fill
          sizes="(max-width: 1023px) 100vw, 50vw"
          className="object-cover opacity-20 pointer-events-none"
        />
        <div className="relative z-10 max-w-xs rounded-2xl border border-border bg-background/95 p-6 space-y-2.5 shadow-sm">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
            <Box className="h-5 w-5" />
          </div>
          <h3 className="heading-sub">
            {language === "ar"
              ? "المعاينة ثلاثية الأبعاد قريباً"
              : "3D Preview Coming Soon"}
          </h3>
          <p className="small-text text-secondary/75">
            {language === "ar"
              ? "نعمل على تجهيز النموذج ثلاثي الأبعاد لهذا المنتج."
              : "Interactive 3D inspection for this product will be available shortly."}
          </p>
        </div>
      </div>
    );
  }

  // Loading failure state with Retry option
  if (loadError) {
    return (
      <div className="relative h-full w-full flex items-center justify-center bg-surface p-6 text-center">
        <Image
          src={fallbackImage}
          alt={productName}
          fill
          sizes="(max-width: 1023px) 100vw, 50vw"
          className="object-cover opacity-20 pointer-events-none"
        />
        <div className="relative z-10 max-w-xs rounded-2xl border border-border bg-background/95 p-6 space-y-3 shadow-sm">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h3 className="heading-sub">
            {language === "ar"
              ? "تعذر تحميل النموذج ثلاثي الأبعاد"
              : "Unable to Load 3D Model"}
          </h3>
          <p className="small-text text-secondary/75">
            {language === "ar"
              ? "تحقق من اتصال الإنترنت ثم أعد المحاولة."
              : "Please check your connection and try loading the model again."}
          </p>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="btn-primary py-2 px-4"
          >
            <RefreshCw className="h-4 w-4" />
            <span>{language === "ar" ? "إعادة المحاولة" : "Retry"}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onDoubleClick={handleDoubleClick}
      className="relative h-full w-full bg-surface select-none"
    >
      {/* WebGL Canvas Host */}
      <div
        ref={canvasHostRef}
        className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
      />

      {/* Loading Animation */}
      {loading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-surface/90 backdrop-blur-xs">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <span className="small-text font-medium text-secondary">
            {language === "ar" ? "جاري تحميل النموذج..." : "Loading 3D Model..."}
            {progress > 0 ? ` ${progress}%` : ""}
          </span>
        </div>
      )}

      {/* Interactive 3D Controls */}
      <div className="absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <span className="pointer-events-auto label-text rounded-full bg-secondary/85 text-background px-3 py-1">
          {language === "ar"
            ? "اسحب للتدوير · مرر للتكبير"
            : "Drag to rotate · Scroll to zoom · Double-click"}
        </span>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleZoom(1.22)}
            aria-label="Zoom out"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-background/95 border border-border text-secondary hover:border-primary cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.8)}
            aria-label="Zoom in"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-background/95 border border-border text-secondary hover:border-primary cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((a) => !a)}
            aria-label="Toggle auto rotate"
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 small-text font-medium border transition-colors cursor-pointer ${
              autoRotate
                ? "bg-primary border-primary text-background"
                : "bg-background/95 border-border text-secondary hover:border-primary"
            }`}
          >
            {autoRotate ? (
              <Pause className="h-3 w-3" />
            ) : (
              <Play className="h-3 w-3" />
            )}
            <span>{language === "ar" ? "تلقائي" : "Auto"}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset camera view"
            className="inline-flex items-center gap-1 rounded-full bg-background/95 border border-border px-3 py-1.5 small-text font-medium text-secondary hover:border-primary cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{language === "ar" ? "إعادة" : "Reset"}</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-background/95 border border-border text-secondary hover:border-primary cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Expand className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
