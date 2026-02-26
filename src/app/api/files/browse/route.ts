import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import os from 'os';
import type { ErrorResponse } from '@/types';

// 限制的基础路径 - 用户只能在此路径下选择文件夹
const RESTRICTED_BASE_PATH = '/Users/locket/Documents/loctek';

function getWindowsDrives(): string[] {
  if (process.platform !== 'win32') return [];
  const drives: string[] = [];
  for (let i = 65; i <= 90; i++) {
    const drive = String.fromCharCode(i) + ':\\';
    try {
      fs.accessSync(drive);
      drives.push(drive);
    } catch {
      // drive not available
    }
  }
  return drives;
}

// 检查路径是否在允许的基础路径内
function isPathWithinAllowedScope(targetPath: string, basePath: string): boolean {
  const resolvedTarget = path.resolve(targetPath);
  const resolvedBase = path.resolve(basePath);
  return resolvedTarget.startsWith(resolvedBase + path.sep) || resolvedTarget === resolvedBase;
}

// List only directories for folder browsing (restricted to loctek directory)
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const dirParam = searchParams.get('dir');

  // 如果没有指定目录，默认使用限制的基础路径
  const defaultDir = RESTRICTED_BASE_PATH;
  const dir = dirParam || defaultDir;

  const resolvedDir = path.resolve(dir);

  // 检查路径是否在允许的范围内
  if (!isPathWithinAllowedScope(resolvedDir, RESTRICTED_BASE_PATH)) {
    return NextResponse.json<ErrorResponse>(
      { error: `访问被拒绝：只能在 ${RESTRICTED_BASE_PATH} 路径下选择文件夹` },
      { status: 403 }
    );
  }

  if (!fs.existsSync(resolvedDir)) {
    return NextResponse.json<ErrorResponse>(
      { error: 'Directory does not exist' },
      { status: 404 }
    );
  }

  try {
    const entries = fs.readdirSync(resolvedDir, { withFileTypes: true });
    const directories = entries
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .map((e) => ({
        name: e.name,
        path: path.join(resolvedDir, e.name),
      }))
      .filter((item) => {
        // 额外检查：确保子目录也在允许的范围内
        return isPathWithinAllowedScope(item.path, RESTRICTED_BASE_PATH);
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    // 计算父目录，但确保不能超出限制的基础路径
    let parentDir: string | null = null;
    const resolvedParent = path.dirname(resolvedDir);
    if (resolvedParent !== resolvedDir && isPathWithinAllowedScope(resolvedParent, RESTRICTED_BASE_PATH)) {
      parentDir = resolvedParent;
    }

    const drives = getWindowsDrives();

    return NextResponse.json({
      current: resolvedDir,
      parent: parentDir,
      directories,
      drives,
    });
  } catch (error) {
    return NextResponse.json<ErrorResponse>(
      { error: 'Cannot read directory' },
      { status: 500 }
    );
  }
}
