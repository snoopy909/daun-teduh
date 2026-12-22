import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { createProductRecord, getStorageMode, listProducts } from '@/lib/store';
import { productCreateSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('q')?.trim().toLowerCase();
    const maxPriceParam = searchParams.get('maxPrice');
    const sort = searchParams.get('sort') || 'featured';

    let products = await listProducts();

    if (category && category !== 'Semua') {
      if (category === 'Indoor' || category === 'Outdoor') {
        products = products.filter((p) => p.category === category);
      } else if (category === 'Minim Cahaya') {
        products = products.filter((p) => p.lightLevel === 'Low');
      } else if (category === 'Ramah Hewan') {
        products = products.filter((p) => p.petFriendly);
      } else if (category === 'Pemula') {
        products = products.filter((p) => p.difficulty === 'Mudah');
      }
    }

    if (search) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.latinName.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search)
      );
    }

    if (maxPriceParam) {
      const maxPrice = Number(maxPriceParam);
      if (!Number.isNaN(maxPrice) && maxPrice > 0) {
        products = products.filter((p) => p.price <= maxPrice);
      }
    }

    if (sort === 'price-asc') {
      products.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      products.sort((a, b) => b.price - a.price);
    } else if (sort === 'name-asc') {
      products.sort((a, b) => a.name.localeCompare(b.name, 'id'));
    }

    const storageMode = await getStorageMode();
    return NextResponse.json({ products, storageMode });
  } catch (error) {
    console.error('[GET /api/products]', error);
    return NextResponse.json(
      { error: 'Gagal memuat katalog tanaman.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Akses ditolak. Silakan login sebagai admin.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = productCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Data tanaman tidak valid.',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const product = await createProductRecord(parsed.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/products]', error);
    return NextResponse.json(
      { error: 'Gagal menambahkan tanaman baru.' },
      { status: 500 }
    );
  }
}
