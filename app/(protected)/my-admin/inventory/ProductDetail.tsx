'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import ImageUploader from './ImageUploader';
import {
  doc,
  DocumentReference,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import ProductDetailSkeleton from './new-product/ProductDetailSkeleton';
import DeleteButton from '@/components/admin/DeleteButton';
import {
  RevertButton,
  PublishButton,
} from '@/components/admin/PublishRevertButton';
import { ColorEditor } from './new-product/editors/ColorEditor';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SubCategoryEditor } from './new-product/editors/SubCategoryEditor';

// ---- Constants ----------------------

const CATEGORIES = [
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'kids', label: 'Kids' },
];

// ─── Types ──────────────────────────────────

export interface DocumentHandle {
  collection: string; // e.g. "products"
  documentId: string;
}

interface Product {
  name: string;
  slug?: string; // plain string — no nested { current } wrapper needed
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategories: {
    type: string;
    item: string;
  }[];
  images: [];
  colors?: string[];
  sizes?: string[];
  vendorSource?: string;
  featured?: boolean;
  assemblyRequired?: boolean;
  [key: string]: unknown;
}

// ─── Core hook ────────────────────────────────────────────────────────────────

/**
 * Subscribe to the full product document in real-time.
 * Returns the data + a typed setter that patches individual fields.
 */
function useProduct(handle: DocumentHandle) {
  const [data, setData] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const docRef: DocumentReference = doc(
    db,
    handle.collection,
    handle.documentId,
  );

  useEffect(() => {
    const unsub = onSnapshot(docRef, (snap) => {
      setData(snap.exists() ? (snap.data() as Product) : null);
      setLoading(false);
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle.collection, handle.documentId]);

  const setField = useCallback(
    async (field: keyof Product, value: unknown) => {
      await updateDoc(docRef, { [field]: value });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [handle.collection, handle.documentId],
  );

  return { data, loading, setField, docRef };
}

// ─── Field editor components ──────────────────────────────────────────────────

function NameEditor({
  handle,
  value,
  setField,
}: {
  handle: DocumentHandle;
  value: string;
  setField: (f: keyof Product, v: unknown) => void;
}) {
  return (
    <Input
      value={value}
      onChange={(e) => setField('name', e.target.value)}
      placeholder="Product name"
    />
  );
}

function CategoryEditor({
  value,
  setField,
}: {
  value: string;
  setField: (f: keyof Product, v: unknown) => void;
}) {
  return (
    <Select value={value ?? ''} onValueChange={(v) => setField('category', v)}>
      <SelectTrigger>
        <SelectValue placeholder="Select category" />
      </SelectTrigger>
      <SelectContent>
        {CATEGORIES.map((c) => (
          <SelectItem key={c.value} value={c.value}>
            {c.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function DescriptionEditor({
  value,
  setField,
}: {
  value: string;
  setField: (f: keyof Product, v: unknown) => void;
}) {
  return (
    <Textarea
      value={value}
      onChange={(e) => setField('description', e.target.value)}
      placeholder="Product description..."
      rows={4}
    />
  );
}

function PriceEditor({
  value,
  setField,
}: {
  value: number;
  setField: (f: keyof Product, v: unknown) => void;
}) {
  return (
    <Input
      type="number"
      step="1"
      min="0"
      value={value || ''}
      onChange={(e) => setField('price', parseFloat(e.target.value) || 0)}
      placeholder="0.00"
    />
  );
}

function StockEditor({
  value,
  setField,
}: {
  value: number;
  setField: (f: keyof Product, v: unknown) => void;
}) {
  return (
    <Input
      type="number"
      min="0"
      value={value ?? 0}
      onChange={(e) => setField('stock', parseInt(e.target.value) || 0)}
      placeholder="0"
    />
  );
}

// ---- Main Page content --------------------------
const ProductDetailPage = ({ handle }: { handle: DocumentHandle }) => {
  const { data, loading, setField } = useProduct(handle);

  if (loading) return <ProductDetailSkeleton />;

  const product = data ?? ({} as Product);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 sm:text-2xl">
            {product.name || 'New Product'}
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Edit product details
          </p>
        </div>

        <div className="flex items-center gap-2">
          <DeleteButton handle={handle} />
          <RevertButton handle={handle} />
          <PublishButton handle={handle} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
        {/* Main form */}
        <div className="space-y-6 lg:col-span-2">
          {/* Basic info */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
            <h2 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
              Basic Information
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Suspense fallback={<Skeleton className="h-10" />}>
                  <NameEditor
                    handle={handle}
                    value={product.name ?? ''}
                    setField={setField}
                  />
                </Suspense>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Suspense fallback={<Skeleton className="h-24" />}>
                  <DescriptionEditor
                    value={product.description ?? ''}
                    setField={setField}
                  />
                </Suspense>
              </div>
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
            <h2 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
              Pricing & Inventory
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="price">Price (₦)</Label>
                <Suspense fallback={<Skeleton className="h-10" />}>
                  <PriceEditor value={product.price ?? 0} setField={setField} />
                </Suspense>
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stock</Label>
                <Suspense fallback={<Skeleton className="h-10" />}>
                  <StockEditor value={product.stock ?? 0} setField={setField} />
                </Suspense>
              </div>
            </div>
          </div>

          {/* Attributes */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
            <h2 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
              Attributes
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Sizes</Label>
                <Suspense fallback={<Skeleton className="h-10" />}>
                  {/* Input for sizes */}
                  <Input id="sizes" placeholder="Sizes" />
                </Suspense>
              </div>
              <div className="space-y-2">
                <Label>Colors</Label>
                <Suspense fallback={<Skeleton className="h-10" />}>
                  <ColorEditor
                    value={product.colors ?? []}
                    setField={setField}
                  />
                </Suspense>
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Suspense fallback={<Skeleton className="h-10" />}>
                  <CategoryEditor
                    value={product.category ?? ''}
                    setField={setField}
                  />
                </Suspense>
              </div>
              <div className="space-y-2">
                <Label>Sub-Category</Label>
                <Suspense fallback={<Skeleton className="h-10" />}>
                  <SubCategoryEditor
                    value={product.subCategories ?? []}
                    setField={setField}
                  />
                </Suspense>
              </div>
              <div className="space-y-2">
                <Label>Vendor Source</Label>
                <Suspense fallback={<Skeleton className="h-10" />}>
                  {/* Input for vendor source */}
                  <Input id="vendor-source" placeholder="Vendor Source" />
                </Suspense>
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
            <h2 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
              Options
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    Featured Product
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Show on homepage and promotions
                  </p>
                </div>
                <Suspense fallback={<Skeleton className="h-10 w-10" />}>
                  <Switch id="featured" />
                </Suspense>
              </div>
            </div>
          </div>
        </div>

        {/* sidebar */}
        <div className="space-y-6">
          {/* Image upload */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
            <h2 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
              Product Images
            </h2>
            <ImageUploader
              collection={handle.collection}
              documentId={handle.documentId}
              path="images"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
