'use client';

import { useRouter } from 'next/navigation';
import React, { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, PlusIcon } from 'lucide-react';

type Props = {};

const NewProduct = (props: Props) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleCreateProduct = () => {
    startTransition(async () => {
      const documentId = crypto.randomUUID();
      router.push(`/my-admin/inventory/new-product/${documentId}`);
    });
  };
  return (
    <Button
      className="flex items-center space-x-2"
      onClick={handleCreateProduct}
      disabled={isPending}
    >
      {isPending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <PlusIcon className="mr-2 h-4 w-4" />
      )}

      <p>New Product</p>
    </Button>
  );
};

export default NewProduct;
