import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import os from 'os';
import type { ErrorResponse } from '@/types';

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

// List directories for folder browsing (no restrictions)
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const dirParam = searchParams.get('dir');

  // 如果没有指定目录，默认使用用户主目录
  const defaultDir = os.homedir();
  const dir = dirParam || defaultDir;

  const resolvedDir = path.resolve(dir);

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
      .sort((a, b) => a.name.localeCompare(b.name));

    // 计算父目录
    let parentDir: string | null = null;
    const resolvedParent = path.dirname(resolvedDir);
    if (resolvedParent !== resolvedDir) {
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
