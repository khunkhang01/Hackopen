import { NextResponse } from "next/server";
import { MenuSelectionRequestSchema } from "@/lib/schemas";
import { demoStore } from "@/lib/server/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = MenuSelectionRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid menu selection", issues: parsed.error.flatten() }, { status: 400 });
  }

  const run = demoStore.getRecommendation(parsed.data.runId);
  const menu = run?.menuOptions.find((item) => item.id === parsed.data.menuId);

  if (!run || !menu) {
    return NextResponse.json({ error: "Run or menu not found" }, { status: 404 });
  }

  const selection = demoStore.saveSelection({ ...parsed.data, createdAt: new Date().toISOString() });
  return NextResponse.json({ selection });
}
