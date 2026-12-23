import fs from 'fs';
import path from 'path';
import { Firestore } from '@google-cloud/firestore';

interface AppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

const globalForFirestore = globalThis as unknown as {
  __daunTeduhFirestore?: Firestore | null;
  __daunTeduhFirestoreUnavailable?: boolean;
};

function readAppletConfig(): AppletConfig {
  try {
    const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf-8')) as AppletConfig;
    }
  } catch {
    // ignore invalid config
  }
  return {};
}

export function getFirestoreConfig(): {
  projectId: string | null;
  databaseId: string | null;
} {
  const cfg = readAppletConfig();
  const projectId =
    process.env.GOOGLE_CLOUD_PROJECT?.trim() || cfg.projectId?.trim() || null;
  const databaseId =
    process.env.FIRESTORE_DATABASE_ID?.trim() ||
    cfg.firestoreDatabaseId?.trim() ||
    null;

  return { projectId, databaseId };
}

export function isFirestoreConfigured(): boolean {
  const { projectId, databaseId } = getFirestoreConfig();
  return Boolean(projectId && databaseId);
}

export function getFirestoreClient(): Firestore | null {
  if (globalForFirestore.__daunTeduhFirestoreUnavailable) {
    return null;
  }

  if (globalForFirestore.__daunTeduhFirestore) {
    return globalForFirestore.__daunTeduhFirestore;
  }

  const { projectId, databaseId } = getFirestoreConfig();
  if (!projectId || !databaseId) {
    return null;
  }

  try {
    const db = new Firestore({
      projectId,
      databaseId,
      ignoreUndefinedProperties: true,
    });
    globalForFirestore.__daunTeduhFirestore = db;
    return db;
  } catch (error) {
    console.warn('[Firestore] Failed to initialize client:', error);
    globalForFirestore.__daunTeduhFirestoreUnavailable = true;
    return null;
  }
}

export function markFirestoreUnavailable(): void {
  globalForFirestore.__daunTeduhFirestoreUnavailable = true;
}
