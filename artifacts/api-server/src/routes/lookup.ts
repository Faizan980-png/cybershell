import { Router } from "express";
import { db, scanRecordsTable } from "@workspace/db";
import dns from "dns/promises";

const router = Router();

router.post("/lookup/domain", async (req, res) => {
  const { domain } = req.body as { domain: string };
  if (!domain || typeof domain !== "string") {
    return res.status(400).json({ error: "Domain is required" });
  }

  const cleanDomain = domain.trim().replace(/^https?:\/\//, "").split("/")[0];

  let ipAddresses: string[] = [];
  let nameservers: string[] = [];
  let isValid = false;
  const securityFlags: string[] = [];

  try {
    const addresses = await dns.resolve4(cleanDomain);
    ipAddresses = addresses;
    isValid = true;
  } catch {
    try {
      const addresses = await dns.resolve6(cleanDomain);
      ipAddresses = addresses;
      isValid = true;
    } catch {
      isValid = false;
    }
  }

  if (isValid) {
    try {
      const ns = await dns.resolveNs(cleanDomain);
      nameservers = ns;
    } catch { }

    try {
      await dns.resolveTxt(cleanDomain);
      securityFlags.push("Has TXT Records (possible SPF/DKIM)");
    } catch { }

    try {
      await dns.resolveMx(cleanDomain);
      securityFlags.push("Has MX Records (mail server configured)");
    } catch { }
  }

  const tld = cleanDomain.split(".").pop() ?? "";
  const suspiciousTlds = ["tk", "ml", "ga", "cf", "xyz", "click", "pw"];
  if (suspiciousTlds.includes(tld)) {
    securityFlags.push(`Suspicious TLD: .${tld}`);
  }

  if (!isValid) {
    securityFlags.push("Domain does not resolve — may be invalid or taken down");
  }

  try {
    await db.insert(scanRecordsTable).values({
      type: "lookup",
      target: cleanDomain,
      result: isValid ? `Resolved to ${ipAddresses[0] ?? "unknown"}` : "No resolution",
      riskLevel: isValid ? "Safe" : "Medium",
    });
  } catch (_) {}

  return res.json({
    domain: cleanDomain,
    ipAddresses,
    isValid,
    registrar: null,
    createdDate: null,
    expiresDate: null,
    nameservers,
    securityFlags,
  });
});

router.post("/lookup/ip", async (req, res) => {
  const { ip } = req.body as { ip: string };
  if (!ip || typeof ip !== "string") {
    return res.status(400).json({ error: "IP address is required" });
  }

  const cleanIp = ip.trim();
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Pattern = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;
  const isValid = ipv4Pattern.test(cleanIp) || ipv6Pattern.test(cleanIp);

  if (!isValid) {
    return res.json({ ip: cleanIp, isValid: false });
  }

  const isPrivate =
    /^10\./.test(cleanIp) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(cleanIp) ||
    /^192\.168\./.test(cleanIp) ||
    /^127\./.test(cleanIp) ||
    /^::1$/.test(cleanIp);

  try {
    await db.insert(scanRecordsTable).values({
      type: "lookup",
      target: cleanIp,
      result: isPrivate ? "Private IP" : "Public IP",
      riskLevel: "Safe",
    });
  } catch (_) {}

  if (isPrivate) {
    return res.json({
      ip: cleanIp,
      isValid: true,
      country: null,
      city: null,
      isp: "Private Network",
      isProxy: false,
      isTor: false,
      isVpn: false,
      riskScore: 0,
      latitude: null,
      longitude: null,
    });
  }

  try {
    const response = await fetch(`http://ip-api.com/json/${cleanIp}?fields=status,country,city,isp,lat,lon`);
    if (response.ok) {
      const data = await response.json() as Record<string, unknown>;
      if (data.status === "success") {
        return res.json({
          ip: cleanIp,
          isValid: true,
          country: data.country ?? null,
          city: data.city ?? null,
          isp: data.isp ?? null,
          isProxy: false,
          isTor: false,
          isVpn: false,
          riskScore: 10,
          latitude: data.lat ?? null,
          longitude: data.lon ?? null,
        });
      }
    }
  } catch (_) {}

  return res.json({
    ip: cleanIp,
    isValid: true,
    country: null,
    city: null,
    isp: null,
    isProxy: null,
    isTor: null,
    isVpn: null,
    riskScore: null,
    latitude: null,
    longitude: null,
  });
});

export default router;
