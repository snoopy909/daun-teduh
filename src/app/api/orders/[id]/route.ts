import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { updateOrderStatusRecord } from '@/lib/store';
import { orderStatusUpdateSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Akses ditolak. Silakan login sebagai admin.' },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = orderStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Status pesanan tidak valid.' },
        { status: 400 }
      );
    }

    const order = await updateOrderStatusRecord(id, parsed.data.status);
    if (!order) {
      return NextResponse.json(
        { error: 'Pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error('[PATCH /api/orders/[id]]', error);
    return NextResponse.json(
      { error: 'Gagal mengubah status pesanan.' },
      { status: 500 }
    );
  }
}
