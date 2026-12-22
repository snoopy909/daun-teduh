import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { createOrderRecord, listOrders } from '@/lib/store';
import { orderCreateSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Akses ditolak. Silakan login sebagai admin.' },
        { status: 401 }
      );
    }

    const orders = await listOrders();
    return NextResponse.json({ orders });
  } catch (error) {
    console.error('[GET /api/orders]', error);
    return NextResponse.json(
      { error: 'Gagal mengambil daftar pesanan.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = orderCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Data pesanan belum lengkap atau tidak valid.',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const order = await createOrderRecord(parsed.data);
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('tidak ditemukan') || error.message.includes('tidak mencukupi'))
    ) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('[POST /api/orders]', error);
    return NextResponse.json(
      { error: 'Gagal menyimpan pesanan. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
