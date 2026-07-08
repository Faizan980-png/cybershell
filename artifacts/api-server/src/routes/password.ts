import { Router } from "express";
import { db, scanRecordsTable } from "@workspace/db";
import crypto from "crypto";

const router = Router();

const COMMON_PASSWORDS = new Set([
  "password", "123456", "password123", "admin", "letmein", "qwerty",
  "abc123", "monkey", "1234567890", "password1", "iloveyou", "sunshine",
  "princess", "welcome", "shadow", "superman", "michael", "football",
  "charlie", "master", "hello", "freedom", "whatever", "trustno1",
  "dragon", "baseball", "mustang", "access", "hockey", "batman"
]);

function calcEntropy(password: string): number {
  const charsets: Record<string, number> = {
    lower: /[a-z]/.test(password) ? 26 : 0,
    upper: /[A-Z]/.test(password) ? 26 : 0,
    digits: /[0-9]/.test(password) ? 10 : 0,
    symbols: /[^a-zA-Z0-9]/.test(password) ? 32 : 0,
  };
  const poolSize = Object.values(charsets).reduce((a, b) => a + b, 0);
  if (poolSize === 0) return 0;
  return Math.log2(Math.pow(poolSize, password.length));
}

function estimateCrackTime(entropy: number): string {
  const guessesPerSecond = 1e10;
  const seconds = Math.pow(2, entropy) / guessesPerSecond;
  if (seconds < 1) return "Instantly";
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 3.15e9) return `${Math.round(seconds / 31536000)} years`;
  return "Centuries";
}

router.post("/password/analyze", async (req, res) => {
  const { password } = req.body as { password: string };
  if (!password || typeof password !== "string") {
    return res.status(400).json({ error: "Password is required" });
  }

  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSymbols = /[^a-zA-Z0-9]/.test(password);
  const isCommon = COMMON_PASSWORDS.has(password.toLowerCase());
  const hasRepetition = /(.)\1{2,}/.test(password);

  const entropy = calcEntropy(password);
  const crackTime = estimateCrackTime(entropy);

  let score = 0;
  if (password.length >= 8) score += 15;
  if (password.length >= 12) score += 10;
  if (password.length >= 16) score += 10;
  if (hasUppercase) score += 15;
  if (hasLowercase) score += 10;
  if (hasNumbers) score += 15;
  if (hasSymbols) score += 20;
  if (!isCommon) score += 5;
  if (!hasRepetition) score += 5;
  if (isCommon) score = Math.min(score, 20);
  score = Math.min(score, 100);

  let label = "Very Weak";
  if (score >= 80) label = "Very Strong";
  else if (score >= 60) label = "Strong";
  else if (score >= 40) label = "Fair";
  else if (score >= 20) label = "Weak";

  const suggestions: string[] = [];
  if (password.length < 12) suggestions.push("Use at least 12 characters");
  if (!hasUppercase) suggestions.push("Add uppercase letters (A-Z)");
  if (!hasLowercase) suggestions.push("Add lowercase letters (a-z)");
  if (!hasNumbers) suggestions.push("Include numbers (0-9)");
  if (!hasSymbols) suggestions.push("Add special characters (!@#$%^&*)");
  if (isCommon) suggestions.push("Avoid commonly used passwords");
  if (hasRepetition) suggestions.push("Avoid repeated characters");

  try {
    await db.insert(scanRecordsTable).values({
      type: "password",
      target: `${password.length} chars`,
      result: label,
      riskLevel: score >= 60 ? "Safe" : score >= 40 ? "Low" : score >= 20 ? "Medium" : "High",
    });
  } catch (_) {}

  return res.json({ score, label, entropy: Math.round(entropy * 10) / 10, length: password.length, checks: { hasUppercase, hasLowercase, hasNumbers, hasSymbols, isCommon, hasRepetition }, suggestions, crackTime });
});

export default router;
