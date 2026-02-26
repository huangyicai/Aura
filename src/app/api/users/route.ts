import { NextRequest, NextResponse } from "next/server";
import { getAllUsers, createUser, updateUser, deleteUser } from "@/lib/db";

// GET /api/users - 获取所有用户
export async function GET() {
  try {
    const users = getAllUsers();
    return NextResponse.json({
      users: users.map((u) => ({
        id: u.id,
        username: u.username,
        name: u.name,
        created_at: u.created_at,
        is_active: u.is_active,
      })),
    });
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json(
      { error: "获取用户列表失败" },
      { status: 500 }
    );
  }
}

// POST /api/users - 创建新用户
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password, name } = body;

    if (!username || !password || !name) {
      return NextResponse.json(
        { error: "用户名、密码和姓名不能为空" },
        { status: 400 }
      );
    }

    const user = createUser(username, password, name);
    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error("Create user error:", error);
    return NextResponse.json(
      { error: "创建用户失败，用户名可能已存在" },
      { status: 500 }
    );
  }
}

// PUT /api/users - 更新用户
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, password } = body;

    if (!id) {
      return NextResponse.json(
        { error: "用户 ID 不能为空" },
        { status: 400 }
      );
    }

    const user = updateUser(id, { name, password });
    if (!user) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json({ error: "更新用户失败" }, { status: 500 });
  }
}

// DELETE /api/users - 删除用户
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "用户 ID 不能为空" },
        { status: 400 }
      );
    }

    const success = deleteUser(id);
    if (!success) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json({ error: "删除用户失败" }, { status: 500 });
  }
}
