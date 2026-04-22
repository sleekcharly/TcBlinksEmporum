import { Skeleton } from '@/components/ui/skeleton';
import { Suspense } from 'react';
import ImageUploaderContent from './image_control/ImageUploaderContent';

export interface DocumentHandle {
  /** Firestore collection, e.g. "products" */
  collection: string;
  /** Firestore Document ID */
  documentId: string;
  /** Field inside the document where the image URLs are stored */
  path?: string;
}

// --------------- Public export -------------------------

export default function ImageUploader(props: DocumentHandle) {
  return (
    <Suspense fallback={<ImageUploaderSkeleton />}>
      <ImageUploaderContent {...props} />
    </Suspense>
  );
}

// ----------------- Skeleton -------------------------
function ImageUploaderSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full" />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="aspect-square rounded-lg" />
        <Skeleton className="aspect-square rounded-lg" />
      </div>
    </div>
  );
}
