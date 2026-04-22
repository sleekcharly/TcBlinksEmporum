'use client';

import { useRouter } from 'next/navigation';
import React, { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, PlusIcon } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

type Props = {};

const NewProduct = (props: Props) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleCreateProduct = () => {
    startTransition(async () => {
      const documentId = crypto.randomUUID();

      // Create an empty product document in Firestore.
      // setDoc with an empty shell (createdAt timestamp) is the Firebase
      await setDoc(doc(db, 'products', documentId), {
        name: '',
        description: '',
        price: 0,
        stock: 0,
        sizes: [],
        colors: [],
        category: '',
        vendorSource: '',
        featured: false,
        images: [],
        createdAt: new Date().toISOString(),
      });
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
