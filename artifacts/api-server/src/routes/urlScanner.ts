import { Router } from "express";
import { db, scanRecordsTable } from "@workspace/db";

const router = Router();

const SUSPICIOUS_TLDS = new Set(["xyz", "tk", "ml", "ga", "cf", "click", "zip", "mobi", "pw"]);
const LEGIT_DOMAINS = new Set(["google.com", "github.com", "microsoft.com", "apple.com", "amazon.com", "facebook.com", "twitter.com", "linkedin.com", "stackoverflow.com", "wikipedia.org"]);

interface ThreatIndicator {
  type: string;
  description: string;
  severity: "info" | "low" | "medium" | "high" | "critical";
}

function analyzeUrl(rawUrl: string): {
  riskScore: number;
  riskLevel: string;
  isSafe: boolean;
  indicators: ThreatIndicator[];
  summary: string;
  domain: string | null;
  protocol: string | null;
} {
  const indicators: ThreatIndicator[] = [];
  let riskScore = 0;

  let parsedUrl: URL | null = null;
  let domain: string | null = null;
  let protocol: string | null = null;

  try {
    const urlToParse = rawUrl.startsWith("http") ? rawUrl : `http://${rawUrl}`;
    parsedUrl = new URL(urlToParse);
    domain = parsedUrl.hostname;
    protocol = parsedUrl.protocol.replace(":", "");
  } catch {
    indicators.push({ type: "invalid_url", description: "URL could not be parsed — malformed structure", severity: "critical" });
    return { riskScore: 100, riskLevel: "Critical", isSafe: false, indicators, summary: "Invalid URL structure detected.", domain: null, protocol: null };
  }

  if (protocol === "http") {
    riskScore += 20;
    indicators.push({ type: "no_https", description: "Connection is unencrypted (HTTP). Data may be intercepted.", severity: "medium" });
  } else if (protocol === "https") {
    indicators.push({ type: "https", description: "Connection is encrypted (HTTPS)", severity: "info" });
  }

  const tld = domain.split(".").pop() ?? "";
  if (SUSPICIOUS_TLDS.has(tld)) {
    riskScore += 25;
    indicators.push({ type: "suspicious_tld", description: `Top-level domain .${tld} is commonly used for malicious sites`, severity: "high" });
  }

  const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipPattern.test(domain)) {
    riskScore += 30;
    indicators.push({ type: "ip_address", description: "URL uses an IP address instead of a domain name — common in phishing attacks", severity: "high" });
  }

  const subdomainParts = domain.split(".");
  if (subdomainParts.length > 4) {
    riskScore += 15;
    indicators.push({ type: "excessive_subdomains", description: "Unusually deep subdomain structure — common phishing technique", severity: "medium" });
  }

  const phishingKeywords = ["login", "signin", "verify", "account", "secure", "update", "confirm", "paypal", "bank", "password", "wallet"];
  const foundKeywords = phishingKeywords.filter(k => rawUrl.toLowerCase().includes(k));
  if (foundKeywords.length > 0) {
    riskScore += foundKeywords.length * 10;
    indicators.push({ type: "phishing_keywords", description: `Suspicious keywords found: ${foundKeywords.join(", ")}`, severity: foundKeywords.length > 2 ? "high" : "medium" });
  }

  if (rawUrl.length > 200) {
    riskScore += 15;
    indicators.push({ type: "long_url", description: "Extremely long URL — often used to hide the true destination", severity: "medium" });
  }

  const encodedChars = (rawUrl.match(/%[0-9a-fA-F]{2}/g) || []).length;
  if (encodedChars > 5) {
    riskScore += 20;
    indicators.push({ type: "url_encoding", description: "Excessive URL encoding may be used to obfuscate the true destination", severity: "high" });
  }

  if (parsedUrl.search.length > 100) {
    riskScore += 10;
    indicators.push({ type: "long_query", description: "Unusually long query string detected", severity: "low" });
  }

  const baseDomain = domain.split(".").slice(-2).join(".");
  if (LEGIT_DOMAINS.has(baseDomain) && indicators.length <= 1) {
    riskScore = Math.max(0, riskScore - 20);
    indicators.push({ type: "known_domain", description: `${baseDomain} is a well-known legitimate domain`, severity: "info" });
  }

  riskScore = Math.min(riskScore, 100);

  let riskLevel = "Safe";
  if (riskScore >= 80) riskLevel = "Critical";
  else if (riskScore >= 60) riskLevel = "High";
  else if (riskScore >= 40) riskLevel = "Medium";
  else if (riskScore >= 20) riskLevel = "Low";

  const isSafe = riskScore < 20;

  const criticalCount = indicators.filter(i => i.severity === "critical" || i.severity === "high").length;
  const summary = isSafe
    ? "No significant threats detected. This URL appears safe."
    : `${criticalCount} high-severity indicator(s) found. Exercise caution before visiting this URL.`;

  return { riskScore, riskLevel, isSafe, indicators, summary, domain, protocol };
}

router.post("/url/scan", async (req, res) => {
  const { url } = req.body as { url: string };
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "URL is required" });
  }

  const analysis = analyzeUrl(url.trim());

  try {
    await db.insert(scanRecordsTable).values({
      type: "url",
      target: url.trim().substring(0, 200),
      result: analysis.riskLevel,
      riskLevel: analysis.riskLevel,
    });
  } catch (_) {}

  return res.json({ url: url.trim(), ...analysis });
});

export default router;
