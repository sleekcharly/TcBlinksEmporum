import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import React, { Suspense, use } from 'react';
import ProductDetailSkeleton from '../ProductDetailSkeleton';
import ProductDetail from '../../ProductDetail';

interface PageProps {
  params: Promise<{ id: string }>;
}

export interface DocumentHandle {
  collection: string; // e.g. "products"
  documentId: string;
}

const NewProduct = ({ params }: PageProps) => {
  const { id } = use(params);

  const handle: DocumentHandle = {
    collection: 'products',
    documentId: id,
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-3">
      {/* Back Link */}
      <Link
        href="/my-admin/orders"
        className="inline-flex items-center text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Inventory
      </Link>

      {/* Product Detail */}
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductDetail handle={handle} />
      </Suspense>
    </div>
  );
};

export default NewProduct;
