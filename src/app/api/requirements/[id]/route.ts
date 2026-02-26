import { NextRequest, NextResponse } from "next/server";
import { getRequirement } from "@/lib/db";

// 获取单个需求详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const id = (await params).id;
    const requirement = getRequirement(id, userId);

    if (!requirement) {
      return NextResponse.json({ error: "需求不存在" }, { status: 404 });
    }

    return NextResponse.json({ requirement });
  } catch (error) {
    console.error("Get requirement error:", error);
    return NextResponse.json(
      { error: "获取需求详情失败" },
      { status: 500 }
    );
  }
}
