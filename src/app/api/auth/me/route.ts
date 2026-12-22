import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getStorageMode } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  const storageMode = await getStorageMode();

  if (!session) {
    return NextResponse.json({ authenticated: false, user: null, storageMode });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      email: session.email,
      name: session.name,
      role: session.role,
    },
    storageMode,
  });
}
