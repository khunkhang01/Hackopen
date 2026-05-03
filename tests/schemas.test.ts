import { describe, expect, it } from "vitest";
import { defaultDailyContext, defaultProfile } from "@/lib/demo/defaults";
import { DailyContextSchema, UserProfileSchema } from "@/lib/schemas";

describe("data contracts", () => {
  it("accepts the seeded profile and daily context", () => {
    expect(UserProfileSchema.parse(defaultProfile).name).toBe("Ari");
    expect(DailyContextSchema.parse(defaultDailyContext).pm25).toBe(52);
  });

  it("rejects unsafe profile ages", () => {
    const parsed = UserProfileSchema.safeParse({ ...defaultProfile, age: 8 });
    expect(parsed.success).toBe(false);
  });
});
