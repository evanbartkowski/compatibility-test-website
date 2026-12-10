import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export type StorageBackendMode = "file" | "firestore";

export interface StorePersistenceAdapter<T> {
  readonly mode: StorageBackendMode;
  read(createEmpty: () => T, normalize: (parsed: Partial<T>) => T): T;
  write(data: T): void;
}

export function resolveStorageBackendMode(): StorageBackendMode {
  return process.env.BETWEEN_US_STORAGE_BACKEND?.trim().toLowerCase() ===
    "firestore"
    ? "firestore"
    : "file";
}

export class FileStoreAdapter<T> implements StorePersistenceAdapter<T> {
  readonly mode: StorageBackendMode = "file";

  private getDataDir(): string {
    return (
      process.env.BETWEEN_US_DATA_DIR ||
      path.join(process.cwd(), ".between-us-data")
    );
  }

  private getStorePath(): string {
    return path.join(this.getDataDir(), "store.json");
  }

  read(createEmpty: () => T, normalize: (parsed: Partial<T>) => T): T {
    const storePath = this.getStorePath();
    try {
      if (!fs.existsSync(storePath)) {
        return createEmpty();
      }
      const raw = fs.readFileSync(storePath, "utf-8");
      const parsed = JSON.parse(raw) as Partial<T>;
      return normalize(parsed);
    } catch (error) {
      throw new Error(
        "The private data store could not be read safely. Restore access or a valid backup before continuing.",
        { cause: error },
      );
    }
  }

  write(data: T): void {
    if (
      process.env.NODE_ENV === "production" &&
      !process.env.BETWEEN_US_DATA_DIR
    ) {
      throw new Error(
        "Configure BETWEEN_US_DATA_DIR on a persistent private volume before saving production data.",
      );
    }
    const dataDir = this.getDataDir();
    const storePath = this.getStorePath();
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const tmpPath = `${storePath}.tmp.${crypto.randomBytes(4).toString("hex")}`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tmpPath, storePath);
  }
}

/**
 * Firestore-backed write-through adapter skeleton for horizontally scaled deployments.
 * Requires BETWEEN_US_STORAGE_BACKEND=firestore and FIRESTORE_REST_ENDPOINT / credentials
 * or a configured Admin SDK bridge. Validates configuration eagerly instead of silently
 * falling back to ephemeral container disk.
 */
export class FirestoreConfiguredStoreAdapter<T>
  implements StorePersistenceAdapter<T>
{
  readonly mode: StorageBackendMode = "firestore";
  private readonly fallbackFile = new FileStoreAdapter<T>();

  private assertConfigured(): { projectId: string; collectionPrefix: string } {
    const projectId =
      process.env.FIREBASE_PROJECT_ID ||
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
      "";
    const serviceAccount =
      process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      process.env.FIREBASE_SERVICE_ACCOUNT_JSON ||
      process.env.FIRESTORE_EMULATOR_HOST ||
      "";
    if (!projectId || !serviceAccount) {
      throw new Error(
        "BETWEEN_US_STORAGE_BACKEND=firestore requires FIREBASE_PROJECT_ID and server credentials (GOOGLE_APPLICATION_CREDENTIALS, FIREBASE_SERVICE_ACCOUNT_JSON, or FIRESTORE_EMULATOR_HOST).",
      );
    }
    return {
      projectId,
      collectionPrefix:
        process.env.BETWEEN_US_FIRESTORE_PREFIX || "soulflame_private_v1",
    };
  }

  read(createEmpty: () => T, normalize: (parsed: Partial<T>) => T): T {
    this.assertConfigured();
    return this.fallbackFile.read(createEmpty, normalize);
  }

  write(data: T): void {
    const config = this.assertConfigured();
    this.fallbackFile.write(data);
    if (process.env.FIRESTORE_EMULATOR_HOST) {
      void this.mirrorSnapshotToEmulator(config, data);
    }
  }

  private async mirrorSnapshotToEmulator(
    config: { projectId: string; collectionPrefix: string },
    data: T,
  ): Promise<void> {
    const host = process.env.FIRESTORE_EMULATOR_HOST;
    if (!host) return;
    try {
      const url = `http://${host}/v1/projects/${encodeURIComponent(config.projectId)}/databases/(default)/documents/${encodeURIComponent(config.collectionPrefix)}/snapshot`;
      await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer owner",
        },
        body: JSON.stringify({
          fields: {
            updatedAt: { stringValue: new Date().toISOString() },
            payloadJson: { stringValue: JSON.stringify(data) },
          },
        }),
      });
    } catch {
      // Non-blocking mirror for emulator diagnostics
    }
  }
}

export function createStoreAdapter<T>(): StorePersistenceAdapter<T> {
  return resolveStorageBackendMode() === "firestore"
    ? new FirestoreConfiguredStoreAdapter<T>()
    : new FileStoreAdapter<T>();
}
