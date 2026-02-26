import { NextRequest, NextResponse } from "next/server";
import { getUserByUsername } from "@/lib/db";

// 生成简单的 token
function generateToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // 验证输入
    if (!username || !password) {
      return NextResponse.json(
        { error: "账号和密码不能为空" },
        { status: 400 }
      );
    }

    // 从数据库验证用户
    const user = getUserByUsername(username);
    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: "账号或密码错误" },
        { status: 401 }
      );
    }

    // 生成 token
    const token = generateToken();

    // 创建响应并设置 cookie
    const response = NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
      },
    });

    // 设置 cookie
    response.cookies.set("auth_token", token, {
      httpOnly: false, // 在 Electron 中需要客户端访问
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "服务器错误，请重试" },
      { status: 500 }
    );
  }
}
