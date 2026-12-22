import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { getPrismaClient } from '@/lib/prisma';

export const ADMIN_COOKIE_NAME = 'daun_teduh_admin_session';

export interface AdminSessionPayload {
  email: string;
  name: string;
  role: string;
  exp: number;
}

function getAdminSecret(): string {
  return (
    process.env.ADMIN_SECRET?.trim() ||
    'daun-teduh-dev-secret-change-in-production-32chars'
  );
}

function signPayload(payloadBase64: string): string {
  return crypto
    .createHmac('sha256', getAdminSecret())
    .update(payloadBase64)
    .digest('base64url');
}

export function createSessionToken(user: { email: string; name: string; role: string }): string {
  const payload: AdminSessionPayload = {
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 hari
  };
  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = signPayload(payloadBase64);
  return `${payloadBase64}.${signature}`;
}

export function verifySessionToken(token: string | undefined): AdminSessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadBase64, providedSig] = parts;
  const expectedSig = signPayload(payloadBase64);

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadBase64, 'base64url').toString('utf-8')
    ) as AdminSessionPayload;
    if (!parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<{ email: string; name: string; role: string } | null> {
  const normalizedEmail = email.trim().toLowerCase();

  // 1. Cek database AdminUser jika PostgreSQL aktif
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const admin = await prisma.adminUser.findUnique({
        where: { email: normalizedEmail },
      });
      if (admin) {
        const valid = await bcrypt.compare(password, admin.passwordHash);
        if (valid) {
          return { email: admin.email, name: admin.name, role: admin.role };
        }
      }
    } catch (error) {
      console.warn('[Auth] Database check skipped, falling back to env credentials:', error);
    }
  }

  // 2. Fallback ke .env (default admin@daunteduh.id / admin123)
  const envEmail = (process.env.ADMIN_EMAIL || 'admin@daunteduh.id').trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD || 'admin123';

  if (normalizedEmail === envEmail && password === envPassword) {
    return {
      email: envEmail,
      name: 'Kurator Daun Teduh',
      role: 'ADMIN',
    };
  }

  return null;
}
