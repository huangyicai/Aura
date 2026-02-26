import { NextRequest, NextResponse } from "next/server";
import { getAllRequirements, createRequirement, updateRequirement, deleteRequirement } from "@/lib/db";

// 获取所有需求
export async function GET(request: NextRequest) {
  try {
    // 从请求头获取用户ID
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const requirements = getAllRequirements(userId);
    return NextResponse.json({ requirements });
  } catch (error) {
    console.error("Get requirements error:", error);
    return NextResponse.json(
      { error: "获取需求列表失败" },
      { status: 500 }
    );
  }
}

// 创建新需求
export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const body = await request.json();
    const { description, version, filePath, fileType, executionNode } = body;

    if (!description || !version || !filePath) {
      return NextResponse.json(
        { error: "描述、版本和文件不能为空" },
        { status: 400 }
      );
    }

    const requirement = createRequirement(
      userId,
      description,
      version,
      filePath,
      fileType,
      executionNode
    );

    return NextResponse.json({ requirement }, { status: 201 });
  } catch (error) {
    console.error("Create requirement error:", error);
    return NextResponse.json(
      { error: "创建需求失败" },
      { status: 500 }
    );
  }
}

// 更新需求 (通过query参数传递id)
export async function PUT(request: NextRequest) {
  try {
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "缺少需求ID" }, { status: 400 });
    }

    const body = await request.json();

    const requirement = updateRequirement(id, userId, body);
    if (!requirement) {
      return NextResponse.json({ error: "需求不存在" }, { status: 404 });
    }

    return NextResponse.json({ requirement });
  } catch (error) {
    console.error("Update requirement error:", error);
    return NextResponse.json(
      { error: "更新需求失败" },
      { status: 500 }
    );
  }
}

// 删除需求 (通过query参数传递id)
export async function DELETE(request: NextRequest) {
  try {
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "缺少需求ID" }, { status: 400 });
    }

    const success = deleteRequirement(id, userId);

    if (!success) {
      return NextResponse.json({ error: "需求不存在" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete requirement error:", error);
    return NextResponse.json(
      { error: "删除需求失败" },
      { status: 500 }
    );
  }
}
