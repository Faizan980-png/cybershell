import { Router } from "express";
import { db, scanRecordsTable } from "@workspace/db";
import { desc, count, eq } from "drizzle-orm";

const router = Router();

router.get("/dashboard/stats", async (req, res) => {
  try {
    const [total] = await db.select({ count: count() }).from(scanRecordsTable);
    const [passwords] = await db.select({ count: count() }).from(scanRecordsTable).where(eq(scanRecordsTable.type, "password"));
    const [urls] = await db.select({ count: count() }).from(scanRecordsTable).where(eq(scanRecordsTable.type, "url"));
    const [hashes] = await db.select({ count: count() }).from(scanRecordsTable).where(eq(scanRecordsTable.type, "hash"));
    const [lookups] = await db.select({ count: count() }).from(scanRecordsTable).where(eq(scanRecordsTable.type, "lookup"));

    const allScans = await db.select({ riskLevel: scanRecordsTable.riskLevel }).from(scanRecordsTable);
    const threatsDetected = allScans.filter(s => s.riskLevel && !["Safe", "info"].includes(s.riskLevel)).length;
    const safeScans = allScans.filter(s => s.riskLevel === "Safe" || s.riskLevel === null).length;

    return res.json({
      totalScans: Number(total?.count ?? 0),
      passwordScans: Number(passwords?.count ?? 0),
      urlScans: Number(urls?.count ?? 0),
      hashScans: Number(hashes?.count ?? 0),
      lookupScans: Number(lookups?.count ?? 0),
      threatsDetected,
      safeScans,
    });
  } catch (err) {
    req.log.error({ err }, "Error getting dashboard stats");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/scans/recent", async (req, res) => {
  try {
    const scans = await db
      .select()
      .from(scanRecordsTable)
      .orderBy(desc(scanRecordsTable.timestamp))
      .limit(20);

    return res.json(scans.map(s => ({
      ...s,
      timestamp: s.timestamp.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Error getting recent scans");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
