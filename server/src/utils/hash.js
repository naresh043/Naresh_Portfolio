import crypto from "node:crypto";
import { ENV } from "../config/env.js";

let warnedFallback = false;

function getHmacKey() {
  if (ENV.IP_HASH_SECRET && ENV.IP_HASH_SECRET.length >= 16) {
    return ENV.IP_HASH_SECRET;
  }
  if (!ENV.JWT_SECRET) {
    throw new Error(
      "Missing IP_HASH_SECRET (and JWT_SECRET fallback) required for HMAC hashing."
    );
  }
  if (!warnedFallback) {
    warnedFallback = true;
    console.warn(
      "[Security Warning] IP_HASH_SECRET is not set (or <16 chars). Deriving a domain-separated HMAC key from JWT_SECRET. Set IP_HASH_SECRET in server/.env for full key separation."
    );
  }
  return crypto
    .createHmac("sha256", ENV.JWT_SECRET)
    .update("naresh-portfolio:ip-hash:v1")
    .digest("hex");
}

function getClientIp(req) {
  return String(req.ip || req.socket?.remoteAddress || "unknown");
}

export function hashIp(req) {
  return crypto
    .createHmac("sha256", getHmacKey())
    .update(getClientIp(req))
    .digest("hex")
    .slice(0, 24);
}

export function hashVoter(req, voterId = "") {
  const ip = getClientIp(req);
  const ua = String(req.headers["user-agent"] || "");
  const payload = voterId ? `${ip}::${voterId}` : `${ip}::${ua}`;
  return crypto
    .createHmac("sha256", getHmacKey())
    .update(payload)
    .digest("hex");
}
