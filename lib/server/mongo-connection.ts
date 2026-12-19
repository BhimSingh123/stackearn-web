import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { getMongoModels } from './mongo-models';

export class DatabaseConfigurationError extends Error {
  readonly statusCode = 503;
  constructor(message = 'MONGODB_URI environment variable is required.') {
    super(message);
    this.name = 'DatabaseConfigurationError';
  }
}

export class DatabaseUnavailableError extends Error {
  readonly statusCode = 503;
  constructor(message = 'MongoDB database is unavailable.') {
    super(message);
    this.name = 'DatabaseUnavailableError';
  }
}

const globalForMongo = globalThis as unknown as {
  __stackearnEnvLoaded?: boolean;
  __stackearnMongoosePromise?: Promise<typeof mongoose> | null;
  __stackearnIndexesPromise?: Promise<void> | null;
  __stackearnMongoListenersBound?: boolean;
};

export function loadEnvFilesIfNeeded(): void {
  if (globalForMongo.__stackearnEnvLoaded) return;
  globalForMongo.__stackearnEnvLoaded = true;

  const candidates = ['.env.local', '.env'];
  for (const filename of candidates) {
    const filePath = path.join(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = line.slice(0, eqIdx).trim();
        if (!key || process.env[key] !== undefined) continue;
        let val = line.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        process.env[key] = val;
      }
    } catch {
      // Ignore unreadable env file
    }
  }
}

export function sanitizeDbErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown database error');
  return raw.replace(
    /(mongodb(?:\+srv)?:\/\/)([^/\s@]+@)/gi,
    '$1***:***@'
  );
}

export function getRedactedMongoTarget(uri?: string): {
  scheme: string;
  host: string;
  dbName: string;
} {
  const raw = (uri ?? process.env.MONGODB_URI ?? '').trim();
  if (!raw) {
    return { scheme: 'none', host: 'unconfigured', dbName: 'none' };
  }
  try {
    const cleaned = raw.replace(/^mongodb\+srv:\/\//i, 'https://').replace(/^mongodb:\/\//i, 'http://');
    const parsed = new URL(cleaned);
    const scheme = raw.toLowerCase().startsWith('mongodb+srv://')
      ? 'mongodb+srv'
      : 'mongodb';
    const dbName = parsed.pathname.replace(/^\//, '') || 'default';
    return {
      scheme,
      host: parsed.host || 'unknown',
      dbName,
    };
  } catch {
    return { scheme: 'mongodb', host: 'redacted', dbName: 'unknown' };
  }
}

export function isMongoConfigured(): boolean {
  loadEnvFilesIfNeeded();
  const uri = process.env.MONGODB_URI?.trim() || '';
  return Boolean(
    uri && (uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://'))
  );
}

export function isMongoRequired(): boolean {
  if (isMongoConfigured()) return true;
  if (process.env.NEXT_PHASE === 'phase-production-build') return false;
  return process.env.NODE_ENV === 'production';
}

export function getConfiguredDbMode(): 'mongodb' | 'local-dev-unconfigured' {
  return isMongoRequired() ? 'mongodb' : 'local-dev-unconfigured';
}

async function ensureIndexesOnce(): Promise<void> {
  if (globalForMongo.__stackearnIndexesPromise) {
    return globalForMongo.__stackearnIndexesPromise;
  }

  globalForMongo.__stackearnIndexesPromise = (async () => {
    const models = getMongoModels();
    await Promise.all(
      Object.values(models).map(async (model) => {
        try {
          await model.createIndexes();
        } catch (err) {
          console.warn(
            `[MongoDB] Index creation notice on ${model.collection.collectionName}:`,
            sanitizeDbErrorMessage(err)
          );
        }
      })
    );
  })();

  try {
    await globalForMongo.__stackearnIndexesPromise;
  } catch (err) {
    globalForMongo.__stackearnIndexesPromise = null;
    throw err;
  }
}

export async function connectToMongo(): Promise<typeof mongoose> {
  loadEnvFilesIfNeeded();

  const uri = process.env.MONGODB_URI?.trim() || '';
  if (!uri || (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://'))) {
    throw new DatabaseConfigurationError(
      'MONGODB_URI is not configured. Set a valid mongodb:// or mongodb+srv:// connection string.'
    );
  }

  if (mongoose.connection.readyState === 1) {
    await ensureIndexesOnce();
    return mongoose;
  }

  if (!globalForMongo.__stackearnMongoListenersBound) {
    globalForMongo.__stackearnMongoListenersBound = true;
    mongoose.connection.on('error', (err) => {
      console.error('[MongoDB] Connection error:', sanitizeDbErrorMessage(err));
      globalForMongo.__stackearnMongoosePromise = null;
    });
    mongoose.connection.on('disconnected', () => {
      globalForMongo.__stackearnMongoosePromise = null;
      globalForMongo.__stackearnIndexesPromise = null;
    });
  }

  if (!globalForMongo.__stackearnMongoosePromise) {
    mongoose.set('bufferCommands', false);
    globalForMongo.__stackearnMongoosePromise = mongoose.connect(uri, {
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 10000,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 15000,
      retryWrites: true,
      family: 4,
    });
  }

  try {
    const conn = await globalForMongo.__stackearnMongoosePromise;
    await ensureIndexesOnce();
    return conn;
  } catch (err) {
    globalForMongo.__stackearnMongoosePromise = null;
    globalForMongo.__stackearnIndexesPromise = null;
    const safeMsg = sanitizeDbErrorMessage(err);
    console.error('[MongoDB] Failed to connect:', safeMsg);
    throw new DatabaseUnavailableError(`Unable to connect to MongoDB Atlas: ${safeMsg}`);
  }
}

export async function disconnectMongo(): Promise<void> {
  globalForMongo.__stackearnMongoosePromise = null;
  globalForMongo.__stackearnIndexesPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export async function withMongoTransaction<T>(
  work: (session: mongoose.ClientSession | null) => Promise<T>
): Promise<T> {
  await connectToMongo();
  const session = await mongoose.startSession();
  try {
    let result!: T;
    try {
      await session.withTransaction(async () => {
        result = await work(session);
      });
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const code = (err as { code?: number })?.code;
      const unsupportedReplicaSet =
        code === 20 ||
        /Transaction numbers are only allowed on a replica set/i.test(msg) ||
        /does not support transactions/i.test(msg);

      if (unsupportedReplicaSet) {
        return await work(null);
      }
      throw err;
    }
  } finally {
    await session.endSession();
  }
}

export async function checkMongoHealth(): Promise<{
  connected: boolean;
  readyState: number;
  latencyMs: number;
  dbName: string;
  host: string;
  scheme: string;
}> {
  const target = getRedactedMongoTarget();
  const started = Date.now();
  await connectToMongo();
  const db = mongoose.connection.db;
  if (!db) {
    throw new DatabaseUnavailableError('MongoDB connection handle is not initialized.');
  }
  await db.admin().ping();
  return {
    connected: true,
    readyState: mongoose.connection.readyState,
    latencyMs: Date.now() - started,
    dbName: db.databaseName || target.dbName,
    host: target.host,
    scheme: target.scheme,
  };
}
