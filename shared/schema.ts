import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const botConnections = pgTable("bot_connections", {
  id: integer("id").primaryKey(),
  botUid: text("bot_uid").notNull(),
  clubCode: text("club_code").notNull(),
  clubName: text("club_name").notNull(),
  status: text("status").notNull(),
  message: text("message"),
  ipAddress: text("ip_address"),
  lastConnected: timestamp("last_connected"),
  lastDisconnected: timestamp("last_disconnected"),
  lastError: text("last_error"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  connectionCount: integer("connection_count").notNull().default(0),
  disconnectionCount: integer("disconnection_count").notNull().default(0),
  errorCount: integer("error_count").notNull().default(0),
});

export const insertBotConnectionSchema = createInsertSchema(botConnections).omit({
  id: true,
});

export type InsertBotConnection = z.infer<typeof insertBotConnectionSchema>;
export type BotConnection = typeof botConnections.$inferSelect;
