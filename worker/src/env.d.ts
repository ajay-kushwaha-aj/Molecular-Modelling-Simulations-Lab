export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>;
  run(): Promise<{ success: boolean; meta?: Record<string, unknown> }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<Array<{ results: T[]; success: boolean }>>;
}

export interface R2ObjectBody {
  body: ReadableStream;
  httpMetadata?: { contentType?: string };
  httpEtag?: string;
  size: number;
}

export interface R2PutOptions {
  httpMetadata?: { contentType?: string; cacheControl?: string };
  customMetadata?: Record<string, string>;
}

export interface R2Bucket {
  get(key: string): Promise<R2ObjectBody | null>;
  put(key: string, value: ArrayBuffer | Uint8Array | string | ReadableStream, options?: R2PutOptions): Promise<unknown>;
  delete(key: string): Promise<void>;
  list(options?: { limit?: number; cursor?: string }): Promise<{
    objects: Array<{ key: string; size: number }>;
    truncated: boolean;
    cursor?: string;
  }>;
}

export interface Env {
  DB: D1Database;
  MEDIA_BUCKET?: R2Bucket;
  ENVIRONMENT?: string;
  ALLOWED_ORIGIN?: string;
  ADMIN_ALLOWLIST_EMAILS?: string;
  GOOGLE_CLIENT_ID?: string;
  SESSION_SECRET?: string;
  SERPAPI_KEY?: string;
  GOOGLE_SCHOLAR_AUTHOR_ID?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'EDITOR';
}
