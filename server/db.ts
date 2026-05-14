import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, periods, songs, scores, InsertPeriod, InsertSong, InsertScore } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ===================== 用户相关 =====================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ===================== 评选期次相关 =====================

export async function getAllPeriods() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(periods).orderBy(desc(periods.createdAt));
}

export async function getActivePeriod() {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(periods).where(eq(periods.isActive, true)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getPeriodById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(periods).where(eq(periods.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createPeriod(data: InsertPeriod) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (data.isActive) {
    await db.update(periods).set({ isActive: false }).where(eq(periods.isActive, true));
  }
  return db.insert(periods).values(data);
}

export async function setPeriodActive(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(periods).set({ isActive: false }).where(eq(periods.isActive, true));
  await db.update(periods).set({ isActive: true }).where(eq(periods.id, id));
}

// ===================== 歌曲相关 =====================

export async function getSongsByPeriod(periodId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(songs).where(eq(songs.periodId, periodId)).orderBy(desc(songs.createdAt));
}

export async function getSongById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(songs).where(eq(songs.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createSong(data: InsertSong) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(songs).values(data);
}

export async function updateSongStats(songId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const songScores = await db.select().from(scores).where(eq(scores.songId, songId));
  const count = songScores.length;
  const total = songScores.reduce((sum, s) => sum + s.scoreNumeric, 0);
  const avg = count > 0 ? total / count : 0;
  await db.update(songs).set({ scoreCount: count, totalScore: total, averageScore: avg }).where(eq(songs.id, songId));
}

// ===================== 评分相关 =====================

export async function getScoreByUserAndSong(userId: number, songId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(scores)
    .where(and(eq(scores.userId, userId), eq(scores.songId, songId))).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getUserScoresForPeriod(userId: number, periodId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(scores).where(and(eq(scores.userId, userId), eq(scores.periodId, periodId)));
}

export async function submitScore(data: InsertScore) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(scores).values(data);
  await updateSongStats(data.songId);
}

export async function getRankingByPeriod(periodId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(songs)
    .where(eq(songs.periodId, periodId))
    .orderBy(desc(songs.averageScore), desc(songs.scoreCount), desc(songs.totalScore));
}

// ===================== 姓名登录相关 =====================

export async function upsertNicknameUser(nickname: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // 用 nickname 作为 openId 的命名空间前缀，确保唯一
  const openId = `nickname:${nickname}`;
  await db.insert(users).values({
    openId,
    nickname,
    name: nickname,
    loginMethod: "nickname",
    lastSignedIn: new Date(),
  }).onDuplicateKeyUpdate({
    set: { lastSignedIn: new Date(), nickname, name: nickname },
  });
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  if (!result[0]) throw new Error("Failed to upsert nickname user");
  return result[0];
}

export async function getUserByNickname(nickname: string) {
  const db = await getDb();
  if (!db) return null;
  const openId = `nickname:${nickname}`;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getAllScoresForPeriod(periodId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      scoreId: scores.id,
      scoreValue: scores.scoreValue,
      scoreNumeric: scores.scoreNumeric,
      comment: scores.comment,
      createdAt: scores.createdAt,
      userId: scores.userId,
      userName: users.name,
      songId: scores.songId,
      songTitle: songs.title,
      artistName: songs.artistName,
      recommenderName: songs.recommenderName,
    })
    .from(scores)
    .leftJoin(users, eq(scores.userId, users.id))
    .leftJoin(songs, eq(scores.songId, songs.id))
    .where(eq(scores.periodId, periodId))
    .orderBy(desc(scores.createdAt));
}
