import { Router } from "express";
import { db, scanRecordsTable } from "@workspace/db";
import crypto from "crypto";

const router = Router();

const HASH_TYPES = [
  { name: "MD5", length: 32, description: "Message Digest 5 — fast but cryptographically broken. Used for checksums." },
  { name: "SHA-1", length: 40, description: "Secure Hash Algorithm 1 — deprecated for security use. Still seen in legacy systems." },
  { name: "SHA-256", length: 64, description: "SHA-2 family — widely used and currently considered secure." },
  { name: "SHA-512", length: 128, description: "SHA-2 family with 512-bit output — stronger than SHA-256." },
  { name: "RIPEMD-160", length: 40, description: "Used in Bitcoin addresses. Similar length to SHA-1." },
  { name: "bcrypt", length: 60, description: "Password hashing function — designed to be slow and resist brute force." },
  { name: "MySQL4/MySQL5", length: 16, description: "Old MySQL password hash format." },
  { name: "CRC32", length: 8, description: "Cyclic Redundancy Check — used for error detection, not security." },
  { name: "Whirlpool", length: 128, description: "512-bit hash — not widely used but cryptographically strong." },
  { name: "Tiger-192", length: 48, description: "Designed for 64-bit systems. Used in some P2P file sharing networks." },
  { name: "NTLM", length: 32, description: "Windows NT LAN Manager hash — used in Windows authentication." },
  { name: "MySQL323", length: 16, description: "Very old MySQL password hash." },
];

router.post("/hash/generate", async (req, res) => {
  const { text } = req.body as { text: string };
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "Text is required" });
  }

  const md5 = crypto.createHash("md5").update(text).digest("hex");
  const sha1 = crypto.createHash("sha1").update(text).digest("hex");
  const sha256 = crypto.createHash("sha256").update(text).digest("hex");
  const sha512 = crypto.createHash("sha512").update(text).digest("hex");

  try {
    await db.insert(scanRecordsTable).values({
      type: "hash",
      target: text.substring(0, 50),
      result: "Generated (MD5/SHA1/SHA256/SHA512)",
      riskLevel: null,
    });
  } catch (_) {}

  return res.json({ md5, sha1, sha256, sha512 });
});

router.post("/hash/identify", async (req, res) => {
  const { hash } = req.body as { hash: string };
  if (!hash || typeof hash !== "string") {
    return res.status(400).json({ error: "Hash is required" });
  }

  const trimmed = hash.trim();
  const possibleTypes = HASH_TYPES.filter(t => t.length === trimmed.length && /^[0-9a-fA-F]+$/.test(trimmed));

  const isHexValid = /^[0-9a-fA-F]+$/.test(trimmed);
  const isBcrypt = /^\$2[aby]\$/.test(trimmed);

  let finalTypes = possibleTypes;
  if (isBcrypt) {
    finalTypes = [{ name: "bcrypt", length: trimmed.length, description: "Password hashing function — designed to be slow and resist brute force." }];
  } else if (!isHexValid) {
    finalTypes = [];
  }

  const confidence = finalTypes.length === 1 ? "High" : finalTypes.length > 1 ? "Medium" : "Unknown";

  try {
    await db.insert(scanRecordsTable).values({
      type: "hash",
      target: trimmed.substring(0, 50) + (trimmed.length > 50 ? "..." : ""),
      result: finalTypes.length > 0 ? finalTypes.map(t => t.name).join("/") : "Unknown",
      riskLevel: null,
    });
  } catch (_) {}

  return res.json({ hash: trimmed, possibleTypes: finalTypes, confidence });
});

export default router;
