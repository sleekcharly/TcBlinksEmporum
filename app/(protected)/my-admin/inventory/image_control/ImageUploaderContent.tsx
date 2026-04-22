'use client';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { db, storage } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import {
  arrayRemove,
  arrayUnion,
  doc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  ChevronDown,
  ChevronUp,
  ImageIcon,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

// -----------------Types -----------------------------

export interface DocumentHandle {
  /** Firestore collection, e.g. "products" */
  collection: string;
  /** Firestore Document ID */
  documentId: string;
  /** Field inside the document where the image URLs are stored */
  path?: string;
}

interface FirebaseImage {
  /** Unique key used for React list rendering & removal */
  _key: string;
  /** URL from Firebase Storage */
  url: string;
  /** Original filename */
  filename: string;
  /** Storage path for file deletion later*/
  storagePath: string;
}

// ─── Hook: subscribe to the images field ────────────

function useFirebaseImages(handle: DocumentHandle) {
  const { collection, documentId, path = 'images' } = handle;
  const [images, setImages] = useState<FirebaseImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const docRef = doc(db, collection, documentId);
    const unsub = onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const raw = data[path];
        setImages(Array.isArray(raw) ? raw : []);
      } else {
        setImages([]);
      }
      setLoading(false);
    });

    return unsub;
  }, [collection, documentId, path]);

  return { images, loading };
}

// ─── Main uploader content ──────────────────

export default function ImageUploaderContent(props: DocumentHandle) {
  const { collection, documentId, path = 'images' } = props;
  const { images, loading } = useFirebaseImages(props);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const docRef = doc(db, collection, documentId);

  // ── Upload ──────────────────────────────────

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadProgress(`Uploading ${i + 1} of ${files.length}...`);

        const key = crypto.randomUUID();
        const storagePath = `${collection}/${documentId}/${key}_${file.name}`;
        const storageRef = ref(storage, storagePath);

        // Upload with progress
        await new Promise<void>((resolve, reject) => {
          const task = uploadBytesResumable(storageRef, file);
          task.on(
            'state_changed',
            (snap) => {
              const pct = Math.round(
                (snap.bytesTransferred / snap.totalBytes) * 100,
              );
              setUploadProgress(`Uploading ${i + 1}/${files.length} - ${pct}%`);
            },
            reject,
            async () => {
              const url = await getDownloadURL(task.snapshot.ref);
              const newImage: FirebaseImage = {
                _key: key,
                url,
                filename: file.name,
                storagePath,
              };

              // Atomically append to the Firestore array
              await updateDoc(docRef, { [path]: arrayUnion(newImage) });
              resolve();
            },
          );
        });
      }

      setUploadProgress(null);
    } catch (err) {
      console.error('Upload failed:', err);
      setUploadProgress('Upload failed. Please try again.');
      setTimeout(() => setUploadProgress(null), 3000);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // ── Delete ──────────────────────────────────

  const handleRemoveImage = async (image: FirebaseImage) => {
    try {
      // Remove from Firestore first (optimistic)
      await updateDoc(docRef, { [path]: arrayRemove(image) });

      // Then delete from storage (best-effort)
      const storageRef = ref(storage, image.storagePath);
      await deleteObject(storageRef).catch((err) =>
        console.warn('Storage delete warning:', err),
      );
    } catch (err) {
      console.error('Remove failed:', console.error);
    }
  };

  // ── Reorder ──────────────────────────────────

  const handleMoveImage = async (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= images.length) return;

    const updated = [...images];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    await updateDoc(docRef, { [path]: updated });
  };

  // ------ Render ------------------------------

  if (loading) return <ImageUploaderSkeleton />;

  return (
    <div className="space-y-4">
      {/* Upload  */}
      <div className="flex items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {uploadProgress}
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              Upload Images
            </>
          )}
        </Button>
      </div>

      {/* Image Grid */}
      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {images.map((image, index) => (
            <ImageThumbnail
              key={image._key}
              image={image}
              index={index}
              isFirst={index === 0}
              onRemove={() => handleRemoveImage(image)}
              onMoveUp={() => handleMoveImage(index, index - 1)}
              onMoveDown={() => handleMoveImage(index, index + 1)}
              canMoveUp={index > 0}
              canMoveDown={index < images.length - 1}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-zinc-200 py-8 dark:border-zinc-700">
          <ImageIcon className="mb-2 h-10 w-10 text-zinc-400" />
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No images uploaded
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            Click "Upload Images" to add product images
          </p>
        </div>
      )}

      {images.length > 0 && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          First image is the main product image. Use arrows to reorder.
        </p>
      )}
    </div>
  );
}

// ─── Thumbnail ────────────────────────────────────────────────────────────────

interface ImageThumbnailProps {
  image: FirebaseImage;
  index: number;
  isFirst: boolean;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

function ImageThumbnail({
  image,
  isFirst,
  onRemove,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
}: ImageThumbnailProps) {
  return (
    <div
      className={cn(
        'group relative aspect-square overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800',
        isFirst &&
          'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-zinc-900',
      )}
    >
      <Image
        src={image.url}
        alt={image.filename ?? 'Product image'}
        fill
        className="object-cover"
        sizes="150px"
        unoptimized // Firebase CDN URLs don't need Next.js optimization
      />

      {/* First image badge */}
      {isFirst && (
        <div className="absolute left-2 top-2 rounded bg-blue-500 px-1.5 py-0.5 text-xs font-medium text-white">
          Main
        </div>
      )}

      {/* Actions overlay */}
      <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
        <div className="flex flex-col gap-1">
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="h-7 w-7"
            onClick={onMoveUp}
            disabled={!canMoveUp}
          >
            <ChevronUp className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="h-7 w-7"
            onClick={onMoveDown}
            disabled={!canMoveDown}
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
        </div>

        <Button
          type="button"
          variant="destructive"
          size="icon"
          className="h-7 w-7"
          onClick={onRemove}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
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
