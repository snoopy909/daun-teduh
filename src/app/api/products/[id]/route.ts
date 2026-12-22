import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import {
  deleteProductRecord,
  findProductById,
  updateProductRecord,
} from '@/lib/store';
import { productUpdateSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await findProductById(id);
    if (!product) {
      return NextResponse.json(
        { error: 'Tanaman tidak ditemukan.' },
        { status: 404 }
      );
    }
    return NextResponse.json({ product });
  } catch (error) {
    console.error('[GET /api/products/[id]]', error);
    return NextResponse.json(
      { error: 'Gagal mengambil detail tanaman.' },
      { status: 500 }
    );
  }
}

export async function PUT(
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
    const parsed = productUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Perubahan data tanaman tidak valid.',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await updateProductRecord(id, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { error: 'Tanaman tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error('[PUT /api/products/[id]]', error);
    return NextResponse.json(
      { error: 'Gagal memperbarui data tanaman.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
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
    const deleted = await deleteProductRecord(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Tanaman tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/products/[id]]', error);
    return NextResponse.json(
      { error: 'Gagal menghapus tanaman.' },
      { status: 500 }
    );
  }
}
