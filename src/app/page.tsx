import { listProducts } from '@/lib/store';
import StorefrontClient from '@/components/StorefrontClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await listProducts();
  return <StorefrontClient initialProducts={products} />;
}
