import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "");

    // 简单验证：检查 token 是否存在
    // 在生产环境中，应该验证 JWT 或查询数据库
    if (!token) {
      return NextResponse.json(
        { authenticated: false, error: "未登录" },
        { status: 401 }
      );
    }

    // 这里可以添加更复杂的 token 验证逻辑
    // 目前简单检查 token 格式
    if (token.length < 10) {
      return NextResponse.json(
        { authenticated: false, error: "无效的 token" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      authenticated: true,
    });
  } catch (error) {
    console.error("Verify error:", error);
    return NextResponse.json(
      { authenticated: false, error: "验证失败" },
      { status: 500 }
    );
  }
}
