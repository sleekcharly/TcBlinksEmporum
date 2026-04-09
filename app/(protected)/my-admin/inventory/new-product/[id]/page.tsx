import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import React, { use } from 'react';

interface PageProps {
  params: Promise<{ id: string }>;
}

const NewProduct = ({ params }: PageProps) => {
  const { id } = use(params);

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
    </div>
  );
};

export default NewProduct;
