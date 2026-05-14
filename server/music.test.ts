import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createUserContext(role: "user" | "admin" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

describe("score.submit validation", () => {
  it("rejects invalid score values", async () => {
    const ctx = createUserContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.score.submit({ songId: 1, periodId: 1, scoreValue: "50", comment: "" })
    ).rejects.toThrow();
  });

  it("accepts below80 as a valid score value (no validation error)", async () => {
    // below80 is a valid score value - it should NOT throw a validation error.
    // The score may succeed or fail due to DB state, but not due to validation.
    const ctx = createUserContext("user");
    const caller = appRouter.createCaller(ctx);
    let thrownError: unknown;
    try {
      await caller.score.submit({ songId: 1, periodId: 1, scoreValue: "below80" });
    } catch (e: unknown) {
      thrownError = e;
    }
    // If it threw, it must NOT be a validation error about score value
    if (thrownError) {
      const msg = thrownError instanceof Error ? thrownError.message : String(thrownError);
      expect(msg).not.toContain("评分值无效");
    }
  });
});

describe("admin procedures", () => {
  it("rejects non-admin creating period", async () => {
    const ctx = createUserContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.period.create({
        title: "Test Period",
        month: "2026-06",
        startDate: "2026-06-01T00:00:00",
        endDate: "2026-06-30T23:59:59",
        isActive: false,
      })
    ).rejects.toThrow("需要管理员权限");
  });

  it("allows admin to call period.create (no permission error)", async () => {
    const ctx = createUserContext("admin");
    const caller = appRouter.createCaller(ctx);
    let thrownError: unknown;
    try {
      await caller.period.create({
        title: "Test Period",
        month: "2026-06",
        startDate: "2026-06-01T00:00:00",
        endDate: "2026-06-30T23:59:59",
        isActive: false,
      });
    } catch (e: unknown) {
      thrownError = e;
    }
    // If it threw, must NOT be a permission error
    if (thrownError) {
      const msg = thrownError instanceof Error ? thrownError.message : String(thrownError);
      expect(msg).not.toContain("需要管理员权限");
    }
  });

  it("rejects non-admin exporting scores", async () => {
    const ctx = createUserContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.admin.exportScores({ periodId: 1 })
    ).rejects.toThrow("需要管理员权限");
  });
});

describe("auth.logout", () => {
  it("clears session cookie", async () => {
    const clearedCookies: string[] = [];
    const ctx: TrpcContext = {
      user: {
        id: 1, openId: "u", email: null, name: null, loginMethod: null,
        role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date(),
      },
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: (name: string) => clearedCookies.push(name) } as unknown as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
    expect(clearedCookies.length).toBeGreaterThan(0);
  });
});
