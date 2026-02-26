import { NextRequest } from 'next/server';
import { getAllSessions, createSession } from '@/lib/db';
import type { CreateSessionRequest, SessionsResponse, SessionResponse } from '@/types';

// Helper function to get user ID from request
function getUserIdFromRequest(request: NextRequest): string | null {
  const userStr = request.headers.get('x-user-id');
  return userStr || null;
}

export async function GET(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    const sessions = getAllSessions(userId || undefined);
    const response: SessionsResponse = { sessions };
    return Response.json(response);
  } catch (error) {
    const message = error instanceof Error ? error.stack || error.message : String(error);
    console.error('[GET /api/chat/sessions] Error:', message);
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return Response.json({ error: '未登录' }, { status: 401 });
    }

    const body: CreateSessionRequest = await request.json();
    const session = createSession(
      userId,
      body.title,
      body.model,
      body.system_prompt,
      body.working_directory,
      body.mode,
    );
    const response: SessionResponse = { session };
    return Response.json(response, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.stack || error.message : String(error);
    console.error('[POST /api/chat/sessions] Error:', message);
    return Response.json({ error: message }, { status: 500 });
  }
}
