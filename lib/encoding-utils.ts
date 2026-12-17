export interface Base64Result {
  ok: boolean;
  output: string;
  error: string | null;
}

export interface UrlParseResult {
  validUrl: boolean;
  protocol: string;
  host: string;
  pathname: string;
  hash: string;
  params: Array<{ key: string; value: string }>;
}

export interface JwtClaimTime {
  claim: "iat" | "exp" | "nbf" | "auth_time";
  label: string;
  unixSeconds: number;
  iso: string;
}

export interface JwtInspectionResult {
  valid: boolean;
  error: string | null;
  parts: [string, string, string] | null;
  header: Record<string, unknown> | null;
  payload: Record<string, unknown> | null;
  headerPretty: string;
  payloadPretty: string;
  algorithm: string;
  tokenType: string;
  expirationStatus: "active" | "expired" | "not-before" | "no-exp";
  expirationLabel: string;
  timestamps: JwtClaimTime[];
}

function bytesToBinaryString(bytes: Uint8Array): string {
  let out = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    out += String.fromCharCode(...chunk);
  }
  return out;
}

function binaryStringToBytes(binary: string): Uint8Array {
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * UTF-8 safe Base64 encoding supporting standard and Base64URL formats.
 */
export function encodeBase64Utf8(input: string, urlSafe = false): Base64Result {
  try {
    const bytes = new TextEncoder().encode(input);
    const standard = btoa(bytesToBinaryString(bytes));
    const output = urlSafe
      ? standard.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
      : standard;
    return { ok: true, output, error: null };
  } catch (err) {
    return {
      ok: false,
      output: "",
      error: err instanceof Error ? err.message : "Could not encode text as Base64.",
    };
  }
}

/**
 * UTF-8 safe Base64 decoding supporting standard, Base64URL, and unpadded strings.
 */
export function decodeBase64Utf8(encoded: string): Base64Result {
  const cleaned = encoded.trim().replace(/\s+/g, "");
  if (!cleaned) {
    return { ok: true, output: "", error: null };
  }
  try {
    let normalized = cleaned.replace(/-/g, "+").replace(/_/g, "/");
    const mod = normalized.length % 4;
    if (mod === 1) {
      return {
        ok: false,
        output: "",
        error: "Invalid Base64 length (cannot be 1 mod 4 characters).",
      };
    }
    if (mod > 0) {
      normalized += "=".repeat(4 - mod);
    }
    const binary = atob(normalized);
    const bytes = binaryStringToBytes(binary);
    const output = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    return { ok: true, output, error: null };
  } catch {
    return {
      ok: false,
      output: "",
      error: "Invalid Base64 input. Check for unsupported characters.",
    };
  }
}

export function encodeUrlString(
  input: string,
  mode: "component" | "uri"
): Base64Result {
  try {
    return {
      ok: true,
      output: mode === "uri" ? encodeURI(input) : encodeURIComponent(input),
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      output: "",
      error: err instanceof Error ? err.message : "URL encoding failed.",
    };
  }
}

export function decodeUrlString(
  input: string,
  mode: "component" | "uri"
): Base64Result {
  try {
    const normalized = mode === "component" ? input.replace(/\+/g, " ") : input;
    return {
      ok: true,
      output:
        mode === "uri"
          ? decodeURI(normalized)
          : decodeURIComponent(normalized),
      error: null,
    };
  } catch {
    return {
      ok: false,
      output: "",
      error: "Malformed percent-encoding sequence (e.g., incomplete %XX token).",
    };
  }
}

export function parseUrlDetails(rawUrl: string): UrlParseResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      validUrl: false,
      protocol: "",
      host: "",
      pathname: "",
      hash: "",
      params: [],
    };
  }

  try {
    const parsed = new URL(trimmed);
    const params: Array<{ key: string; value: string }> = [];
    parsed.searchParams.forEach((value, key) => {
      params.push({ key, value });
    });
    return {
      validUrl: true,
      protocol: parsed.protocol.replace(":", ""),
      host: parsed.host,
      pathname: parsed.pathname,
      hash: parsed.hash,
      params,
    };
  } catch {
    // Attempt query-string-only parsing if input starts with ? or looks like a=1&b=2
    const maybeQuery = trimmed.startsWith("?") ? trimmed.slice(1) : trimmed;
    if (maybeQuery.includes("=")) {
      const sp = new URLSearchParams(maybeQuery);
      const params: Array<{ key: string; value: string }> = [];
      sp.forEach((value, key) => {
        params.push({ key, value });
      });
      if (params.length > 0) {
        return {
          validUrl: false,
          protocol: "",
          host: "",
          pathname: "",
          hash: "",
          params,
        };
      }
    }
    return {
      validUrl: false,
      protocol: "",
      host: "",
      pathname: "",
      hash: "",
      params: [],
    };
  }
}

function formatDurationDelta(seconds: number): string {
  const abs = Math.abs(Math.round(seconds));
  if (abs < 60) return `${abs}s`;
  if (abs < 3600) return `${Math.round(abs / 60)}m`;
  if (abs < 86400) return `${Math.round(abs / 3600)}h`;
  return `${Math.round(abs / 86400)}d`;
}

/**
 * Decodes a JWT header and payload locally inside the browser and formats standard claims.
 */
export function inspectJwtToken(
  rawToken: string,
  nowMs = Date.now()
): JwtInspectionResult {
  const cleaned = rawToken.trim().replace(/^Bearer\s+/i, "");
  if (!cleaned) {
    return {
      valid: false,
      error: null,
      parts: null,
      header: null,
      payload: null,
      headerPretty: "",
      payloadPretty: "",
      algorithm: "",
      tokenType: "",
      expirationStatus: "no-exp",
      expirationLabel: "Paste a JWT token to inspect claims",
      timestamps: [],
    };
  }

  const segments = cleaned.split(".");
  if (segments.length !== 3) {
    return {
      valid: false,
      error: `Expected 3 dot-separated JWT segments (header.payload.signature), found ${segments.length}.`,
      parts: null,
      header: null,
      payload: null,
      headerPretty: "",
      payloadPretty: "",
      algorithm: "",
      tokenType: "",
      expirationStatus: "no-exp",
      expirationLabel: "Invalid JWT format",
      timestamps: [],
    };
  }

  const [headerPart, payloadPart, sigPart] = segments;
  const headerDecoded = decodeBase64Utf8(headerPart);
  const payloadDecoded = decodeBase64Utf8(payloadPart);

  if (!headerDecoded.ok || !payloadDecoded.ok) {
    return {
      valid: false,
      error: headerDecoded.error ?? payloadDecoded.error ?? "Failed to Base64URL-decode JWT.",
      parts: [headerPart, payloadPart, sigPart],
      header: null,
      payload: null,
      headerPretty: "",
      payloadPretty: "",
      algorithm: "",
      tokenType: "",
      expirationStatus: "no-exp",
      expirationLabel: "Invalid Base64URL encoding",
      timestamps: [],
    };
  }

  let headerObj: Record<string, unknown>;
  let payloadObj: Record<string, unknown>;
  try {
    headerObj = JSON.parse(headerDecoded.output) as Record<string, unknown>;
    payloadObj = JSON.parse(payloadDecoded.output) as Record<string, unknown>;
  } catch {
    return {
      valid: false,
      error: "Decoded JWT header or payload is not valid JSON.",
      parts: [headerPart, payloadPart, sigPart],
      header: null,
      payload: null,
      headerPretty: headerDecoded.output,
      payloadPretty: payloadDecoded.output,
      algorithm: "",
      tokenType: "",
      expirationStatus: "no-exp",
      expirationLabel: "Invalid JSON payload",
      timestamps: [],
    };
  }

  const nowSec = Math.floor(nowMs / 1000);
  const claimDefs: Array<{ key: JwtClaimTime["claim"]; label: string }> = [
    { key: "iat", label: "Issued At (iat)" },
    { key: "nbf", label: "Not Before (nbf)" },
    { key: "exp", label: "Expires At (exp)" },
    { key: "auth_time", label: "Auth Time (auth_time)" },
  ];

  const timestamps: JwtClaimTime[] = [];
  for (const def of claimDefs) {
    const val = payloadObj[def.key];
    if (typeof val === "number" && Number.isFinite(val)) {
      timestamps.push({
        claim: def.key,
        label: def.label,
        unixSeconds: val,
        iso: new Date(val * 1000).toISOString(),
      });
    }
  }

  let expirationStatus: JwtInspectionResult["expirationStatus"] = "no-exp";
  let expirationLabel = "No exp claim present";

  const nbf = typeof payloadObj.nbf === "number" ? payloadObj.nbf : null;
  const exp = typeof payloadObj.exp === "number" ? payloadObj.exp : null;

  if (nbf !== null && nowSec < nbf) {
    expirationStatus = "not-before";
    expirationLabel = `Not active yet (starts in ${formatDurationDelta(nbf - nowSec)})`;
  } else if (exp !== null) {
    if (nowSec >= exp) {
      expirationStatus = "expired";
      expirationLabel = `Expired ${formatDurationDelta(nowSec - exp)} ago`;
    } else {
      expirationStatus = "active";
      expirationLabel = `Valid (expires in ${formatDurationDelta(exp - nowSec)})`;
    }
  }

  return {
    valid: true,
    error: null,
    parts: [headerPart, payloadPart, sigPart],
    header: headerObj,
    payload: payloadObj,
    headerPretty: JSON.stringify(headerObj, null, 2),
    payloadPretty: JSON.stringify(payloadObj, null, 2),
    algorithm: typeof headerObj.alg === "string" ? headerObj.alg : "unknown",
    tokenType: typeof headerObj.typ === "string" ? headerObj.typ : "JWT",
    expirationStatus,
    expirationLabel,
    timestamps,
  };
}
