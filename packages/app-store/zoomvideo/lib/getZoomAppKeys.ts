import { z } from "zod";

import getAppKeysFromSlug from "../../_utils/getAppKeysFromSlug";

const zoomAppKeysSchema = z.object({
  client_id: z.string(),
  client_secret: z.string(),
  // Karmoxie fork: when set, the keys belong to a Zoom Server-to-Server OAuth app and
  // meetings are created on that Zoom account (no per-user "Connect Zoom" OAuth needed).
  account_id: z.string().optional(),
});

export const getZoomAppKeys = async () => {
  const appKeys = await getAppKeysFromSlug("zoom");
  return zoomAppKeysSchema.parse(appKeys);
};

let s2sTokenCache: { token: string; expiresAt: number; accountId: string } | null = null;

/**
 * Karmoxie fork: returns a Server-to-Server OAuth access token when the Zoom app keys
 * include an account_id, otherwise null (normal per-user OAuth is used).
 */
export const getZoomS2SAccessToken = async (): Promise<string | null> => {
  const { client_id, client_secret, account_id } = await getZoomAppKeys();
  if (!account_id) return null;

  if (
    s2sTokenCache &&
    s2sTokenCache.accountId === account_id &&
    s2sTokenCache.expiresAt > Date.now() + 60_000
  ) {
    return s2sTokenCache.token;
  }

  const res = await fetch(
    `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${encodeURIComponent(account_id)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${client_id}:${client_secret}`).toString("base64")}`,
      },
    }
  );
  const body = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    reason?: string;
    error?: string;
  };
  if (!res.ok || !body.access_token) {
    throw new Error(`Zoom S2S token request failed: ${res.status} ${body.reason ?? body.error ?? ""}`);
  }

  s2sTokenCache = {
    token: body.access_token,
    expiresAt: Date.now() + (body.expires_in ?? 3600) * 1000,
    accountId: account_id,
  };
  return body.access_token;
};
