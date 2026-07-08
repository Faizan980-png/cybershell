import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const scanRecordsTable = pgTable("scan_records", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  target: text("target").notNull(),
  result: text("result").notNull(),
  riskLevel: text("risk_level"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertScanRecordSchema = createInsertSchema(scanRecordsTable).omit({ id: true, timestamp: true });
export type InsertScanRecord = z.infer<typeof insertScanRecordSchema>;
export type ScanRecord = typeof scanRecordsTable.$inferSelect;
