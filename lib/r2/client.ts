import { S3Client } from "@aws-sdk/client-s3";

/**
 * Cloudflare R2 Storage Architecture
 *
 * NOTE: As per architecture requirements, Cloudflare R2 is the designated object
 * storage for all website images, property images, room photos, and galleries.
 * Supabase Storage is NOT used.
 * Database tables store R2 object keys and CDN URLs.
 */

function getAccountId(): string {
  return process.env.CLOUDFLARE_R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID || "";
}

function getAccessKeyId(): string {
  return process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || "";
}

function getSecretAccessKey(): string {
  return process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || "";
}

export function getR2BucketName(): string {
  return process.env.CLOUDFLARE_R2_BUCKET_NAME || "flatel-images";
}

export function getR2PublicBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL ||
    process.env.CLOUDFLARE_R2_PUBLIC_URL ||
    "https://pub-f471c3e24db144a6a94c290eececee02.r2.dev"
  );
}

let r2ClientInstance: S3Client | null = null;
let r2ClientCacheKey = "";

export function getR2Client(): S3Client {
  const accountId = getAccountId();
  const accessKeyId = getAccessKeyId();
  const secretAccessKey = getSecretAccessKey();
  const cacheKey = `${accountId}:${accessKeyId}:${secretAccessKey.length}`;

  if (!r2ClientInstance || r2ClientCacheKey !== cacheKey) {
    r2ClientInstance = new S3Client({
      region: "auto",
      endpoint: accountId
        ? `https://${accountId}.r2.cloudflarestorage.com`
        : "https://placeholder-account.r2.cloudflarestorage.com",
      credentials: {
        accessKeyId: accessKeyId || "placeholder-access-key",
        secretAccessKey: secretAccessKey || "placeholder-secret-key",
      },
    });
    r2ClientCacheKey = cacheKey;
  }
  return r2ClientInstance;
}

/**
 * Resolves a storage key or path to a public CDN URL.
 */
export function getR2PublicUrl(key: string): string {
  if (!key) return "";
  if (key.startsWith("http://") || key.startsWith("https://")) {
    return key;
  }
  const cleanKey = key.startsWith("/") ? key.slice(1) : key;
  return `${getR2PublicBaseUrl().replace(/\/$/, "")}/${cleanKey}`;
}
