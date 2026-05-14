import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  getAllPeriods,
  getActivePeriod,
  getPeriodById,
  createPeriod,
  setPeriodActive,
  getSongsByPeriod,
  getSongById,
  createSong,
  getScoreByUserAndSong,
  getUserScoresForPeriod,
  submitScore,
  getRankingByPeriod,
  getAllScoresForPeriod,
} from "./db";
import { storagePut } from "./storage";

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "需要管理员权限" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  period: router({
    list: publicProcedure.query(async () => getAllPeriods()),
    active: publicProcedure.query(async () => getActivePeriod()),
    byId: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => getPeriodById(input.id)),
    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        month: z.string().regex(/^\d{4}-\d{2}$/),
        startDate: z.string(),
        endDate: z.string(),
        isActive: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        await createPeriod({
          title: input.title,
          month: input.month,
          startDate: new Date(input.startDate),
          endDate: new Date(input.endDate),
          isActive: input.isActive,
        });
        return { success: true };
      }),
    setActive: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await setPeriodActive(input.id);
        return { success: true };
      }),
  }),

  song: router({
    listByPeriod: protectedProcedure
      .input(z.object({ periodId: z.number() }))
      .query(async ({ input, ctx }) => {
        const songList = await getSongsByPeriod(input.periodId);
        const userScores = await getUserScoresForPeriod(ctx.user.id, input.periodId);
        const scoredSongIds = new Set(userScores.map((s) => s.songId));
        return songList.map((song) => ({ ...song, hasScored: scoredSongIds.has(song.id) }));
      }),
    detail: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const song = await getSongById(input.id);
        if (!song) throw new TRPCError({ code: "NOT_FOUND", message: "歌曲不存在" });
        const myScore = await getScoreByUserAndSong(ctx.user.id, input.id);
        return { ...song, myScore };
      }),
    upload: adminProcedure
      .input(z.object({
        periodId: z.number(),
        title: z.string().min(1),
        artistName: z.string().min(1),
        recommenderName: z.string().min(1),
        style: z.string().optional(),
        description: z.string().optional(),
        audioBase64: z.string().optional(),
        audioMimeType: z.string().optional(),
        audioFileName: z.string().optional(),
        coverBase64: z.string().optional(),
        coverMimeType: z.string().optional(),
        coverFileName: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        let audioUrl: string | undefined;
        let audioKey: string | undefined;
        let coverUrl: string | undefined;
        let coverKey: string | undefined;

        if (input.audioBase64 && input.audioMimeType) {
          const audioBuffer = Buffer.from(input.audioBase64, "base64");
          const ext = input.audioFileName?.split(".").pop() || "mp3";
          const key = `audio/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
          const result = await storagePut(key, audioBuffer, input.audioMimeType);
          audioUrl = result.url;
          audioKey = result.key;
        }

        if (input.coverBase64 && input.coverMimeType) {
          const coverBuffer = Buffer.from(input.coverBase64, "base64");
          const ext = input.coverFileName?.split(".").pop() || "jpg";
          const key = `covers/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
          const result = await storagePut(key, coverBuffer, input.coverMimeType);
          coverUrl = result.url;
          coverKey = result.key;
        }

        await createSong({
          periodId: input.periodId,
          title: input.title,
          artistName: input.artistName,
          recommenderName: input.recommenderName,
          style: input.style,
          description: input.description,
          audioUrl,
          audioKey,
          coverUrl,
          coverKey,
        });

        return { success: true };
      }),
  }),

  score: router({
    submit: protectedProcedure
      .input(z.object({
        songId: z.number(),
        periodId: z.number(),
        scoreValue: z.string(),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        let scoreNumeric: number;
        if (input.scoreValue === "below80") {
          scoreNumeric = 79;
        } else {
          const num = parseInt(input.scoreValue, 10);
          if (isNaN(num) || num < 81 || num > 100) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "评分值无效，请选择 80分以下 或 81-100分" });
          }
          scoreNumeric = num;
        }
        const existing = await getScoreByUserAndSong(ctx.user.id, input.songId);
        if (existing) {
          throw new TRPCError({ code: "CONFLICT", message: "您已经对这首歌评过分了" });
        }
        await submitScore({
          userId: ctx.user.id,
          songId: input.songId,
          periodId: input.periodId,
          scoreValue: input.scoreValue,
          scoreNumeric,
          comment: input.comment,
        });
        return { success: true };
      }),
  }),

  ranking: router({
    byPeriod: publicProcedure
      .input(z.object({ periodId: z.number() }))
      .query(async ({ input }) => {
        const songs = await getRankingByPeriod(input.periodId);
        return songs.map((song, idx) => ({ ...song, rank: idx + 1 }));
      }),
  }),

  admin: router({
    exportScores: adminProcedure
      .input(z.object({ periodId: z.number() }))
      .query(async ({ input }) => {
        const data = await getAllScoresForPeriod(input.periodId);
        const headers = ["评分ID", "歌曲名", "歌手/DJ", "推荐人", "评委", "评分", "数值分", "评论", "评分时间"];
        const rows = data.map((row) => [
          row.scoreId,
          row.songTitle || "",
          row.artistName || "",
          row.recommenderName || "",
          row.userName || "未知",
          row.scoreValue,
          row.scoreNumeric,
          row.comment || "",
          row.createdAt ? new Date(row.createdAt).toLocaleString("zh-CN") : "",
        ]);
        const csv = [headers, ...rows]
          .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
          .join("\n");
        return { csv, count: data.length };
      }),
  }),
});

export type AppRouter = typeof appRouter;
