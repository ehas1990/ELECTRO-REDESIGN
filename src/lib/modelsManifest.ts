import fs from "fs/promises";
import path from "path";

const MODELS_DIR = path.join(process.cwd(), "public", "models");
const MANIFEST_PATH = path.join(MODELS_DIR, "manifest.json");

export async function readModelsManifest(): Promise<Record<string, string>> {
  try {
    const raw = await fs.readFile(MANIFEST_PATH, "utf8");
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function writeModelsManifest(
  manifest: Record<string, string>
): Promise<void> {
  await fs.mkdir(MODELS_DIR, { recursive: true });
  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), "utf8");
}

export function getModelsDir(): string {
  return MODELS_DIR;
}
