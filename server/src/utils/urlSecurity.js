import dns from "node:dns/promises";
import net from "node:net";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "metadata.google.internal",
  "169.254.169.254",
  "metadata",
]);

function isPrivateOrReservedIpv4(ip) {
  const parts = ip.split(".").map(Number);
  if (
    parts.length !== 4 ||
    parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)
  ) {
    return true;
  }

  const [a, b] = parts;
  if (a === 0) return true; // "This" network (0.0.0.0/8)
  if (a === 10) return true; // RFC1918 private (10.0.0.0/8)
  if (a === 100 && b >= 64 && b <= 127) return true; // Carrier-grade NAT (100.64.0.0/10)
  if (a === 127) return true; // Loopback (127.0.0.0/8)
  if (a === 169 && b === 254) return true; // Link-local / AWS & cloud metadata (169.254.0.0/16)
  if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918 private (172.16.0.0/12)
  if (a === 192 && b === 168) return true; // RFC1918 private (192.168.0.0/16)
  if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking (198.18.0.0/15)
  if (a >= 224) return true; // Multicast & reserved

  return false;
}

function isPrivateOrReservedIpv6(ip) {
  const normalized = ip.toLowerCase().split("%")[0];
  if (normalized === "::" || normalized === "::1") return true;
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // Unique local fc00::/7
  if (
    normalized.startsWith("fe8") ||
    normalized.startsWith("fe9") ||
    normalized.startsWith("fea") ||
    normalized.startsWith("feb")
  ) {
    return true; // Link-local fe80::/10
  }

  // IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  const v4MappedMatch = normalized.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (v4MappedMatch) {
    return isPrivateOrReservedIpv4(v4MappedMatch[1]);
  }

  return false;
}

export function isBlockedIpAddress(ip) {
  const version = net.isIP(ip);
  if (version === 4) return isPrivateOrReservedIpv4(ip);
  if (version === 6) return isPrivateOrReservedIpv6(ip);
  return true;
}

export async function validateSafeTargetUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error("Please enter a valid URL (e.g., https://example.com)");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only HTTP and HTTPS URLs are allowed");
  }

  if (parsed.username || parsed.password) {
    throw new Error("URLs containing embedded credentials are not allowed");
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local")
  ) {
    throw new Error(
      "Localhost, local domains, and metadata hosts cannot be scanned",
    );
  }

  if (net.isIP(hostname)) {
    if (isBlockedIpAddress(hostname)) {
      throw new Error(
        "Private, loopback, or reserved IP addresses are not allowed",
      );
    }
    return {
      normalizedUrl: parsed.toString(),
      origin: parsed.origin,
      hostname,
      resolvedAddresses: [hostname],
    };
  }

  let records;
  try {
    records = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error(`Could not resolve hostname "${hostname}"`);
  }

  if (!Array.isArray(records) || records.length === 0) {
    throw new Error(`No DNS records found for "${hostname}"`);
  }

  for (const rec of records) {
    if (isBlockedIpAddress(rec.address)) {
      throw new Error(
        `Target hostname "${hostname}" resolves to a restricted IP address`,
      );
    }
  }

  return {
    normalizedUrl: parsed.toString(),
    origin: parsed.origin,
    hostname,
    resolvedAddresses: records.map((r) => r.address),
  };
}
