import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, float, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  nickname: varchar("nickname", { length: 64 }), // 评委显示姓名（姓名登录方式）
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// TODO: Add your tables here

/**
 * 评选期次表 - 每月一期
 */
export const periods = mysqlTable("periods", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 128 }).notNull(),
  month: varchar("month", { length: 7 }).notNull(), // 格式: 2026-05
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  isActive: boolean("isActive").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Period = typeof periods.$inferSelect;
export type InsertPeriod = typeof periods.$inferInsert;

/**
 * 歌曲表
 */
export const songs = mysqlTable("songs", {
  id: int("id").autoincrement().primaryKey(),
  periodId: int("periodId").notNull(),
  title: varchar("title", { length: 256 }).notNull(),
  artistName: varchar("artistName", { length: 128 }).notNull(),
  recommenderName: varchar("recommenderName", { length: 128 }).notNull(),
  style: varchar("style", { length: 64 }),
  audioUrl: text("audioUrl"),
  audioKey: varchar("audioKey", { length: 512 }),
  coverUrl: text("coverUrl"),
  coverKey: varchar("coverKey", { length: 512 }),
  description: text("description"),
  totalScore: float("totalScore").default(0).notNull(),
  scoreCount: int("scoreCount").default(0).notNull(),
  averageScore: float("averageScore").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Song = typeof songs.$inferSelect;
export type InsertSong = typeof songs.$inferInsert;

/**
 * 评分表 - 每个用户对每首歌只能评分一次
 */
export const scores = mysqlTable("scores", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  songId: int("songId").notNull(),
  periodId: int("periodId").notNull(),
  scoreValue: varchar("scoreValue", { length: 16 }).notNull(), // "below80" 或 "81"-"100"
  scoreNumeric: float("scoreNumeric").notNull(), // below80 存为 79
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Score = typeof scores.$inferSelect;
export type InsertScore = typeof scores.$inferInsert;