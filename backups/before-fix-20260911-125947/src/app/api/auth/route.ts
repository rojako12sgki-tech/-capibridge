import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import { users, sessions } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { randomHex } from "@/lib/crypto";
import type { Env } from "@/types/env";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

// Mock users storage
let mockUsers: any[] = [];
let mockSessions: any[] = [];

export async function GET(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  try {
    const sessionToken = request.cookies.get("session")?.value;
    
    if (!sessionToken) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    if (IS_MOCK_MODE) {
      const session = mockSessions.find(s => s.token === sessionToken);
      if (!session || new Date(session.expiresAt) < new Date()) {
        return applySecurityHeaders(error("Unauthorized", 401));
      }
      const user = mockUsers.find(u => u.id === session.userId);
      return applySecurityHeaders(json({ user }));
    }

    const sessionRecords = await db.select().from(sessions)
      .where(and(eq(sessions.token, sessionToken), eq(sessions.active, true)));
    
    if (sessionRecords.length === 0) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    const session = sessionRecords[0];
    if (new Date(session.expiresAt) < new Date()) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    const userRecords = await db.select().from(users)
      .where(eq(users.id, session.userId));
    
    if (userRecords.length === 0) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    const user = userRecords[0];
    return applySecurityHeaders(json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    }));
  } catch (err: any) {
    console.error("Auth error:", err);
    return applySecurityHeaders(error("Authentication failed", 500));
  }
}

export async function POST(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  try {
    const body = await request.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return applySecurityHeaders(error("Email and password required", 400));
    }

    if (IS_MOCK_MODE) {
      let user = mockUsers.find(u => u.email === email);
      
      if (!user) {
        user = {
          id: `user_${Date.now()}`,
          email,
          password,
          name: name || email.split("@")[0],
          emailVerified: true,
          createdAt: new Date().toISOString()
        };
        mockUsers.push(user);
      }

      const session = {
        id: `session_${Date.now()}`,
        userId: user.id,
        token: randomHex(32),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        active: true
      };
      mockSessions.push(session);

      return applySecurityHeaders(json({
        user: { id: user.id, email: user.email, name: user.name },
        session: { token: session.token }
      }, 201));
    }

    // Real database implementation
    let userRecords = await db.select().from(users).where(eq(users.email, email));
    
    if (userRecords.length === 0) {
      userRecords = await db.insert(users).values({
        email,
        password,
        name: name || email.split("@")[0],
        emailVerified: true
      }).returning();
    }

    const user = userRecords[0];
    const sessionToken = randomHex(32);

    await db.insert(sessions).values({
      userId: user.id,
      token: sessionToken,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    });

    return applySecurityHeaders(json({
      user: { id: user.id, email: user.email, name: user.name },
      session: { token: sessionToken }
    }, 201));
  } catch (err: any) {
    console.error("Registration error:", err);
    return applySecurityHeaders(error("Registration failed", 500));
  }
}

export async function DELETE(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  try {
    const sessionToken = request.cookies.get("session")?.value;
    
    if (sessionToken) {
      if (IS_MOCK_MODE) {
        mockSessions = mockSessions.filter(s => s.token !== sessionToken);
      } else {
        await db.delete(sessions).where(eq(sessions.token, sessionToken));
      }
    }

    return applySecurityHeaders(json({ success: true }));
  } catch (err: any) {
    return applySecurityHeaders(error("Logout failed", 500));
  }
}
