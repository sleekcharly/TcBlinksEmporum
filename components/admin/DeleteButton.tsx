'use client';

import { db } from '@/lib/firebase';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Skeleton } from '../ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';
import { Button } from '../ui/button';
import Link from 'next/link';
import { Loader2, Trash2 } from 'lucide-react';

// ─── Types ────────────────────────────────────────

export interface DocumentHandle {
  collection: string; // e.g. "products"
  documentId: string;
}

interface DeleteButtonProps {
  handle: DocumentHandle;
  redirectTo?: string;
  /** Firestore collection to check for references, e.g. "orders" */
  referencingCollection?: string;
  /** Field inside that collection that holds the product reference, e.g. "productId" */
  referencingField?: string;
}

export default function DeleteButton({
  handle,
  redirectTo = '/my-admin/inventory',
  referencingCollection = 'order',
  referencingField = 'productId',
}: DeleteButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [exists, setExists] = useState(false);
  const [referencingCount, setReferencingCount] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // ---- Real-time: does the document still exists? ------
  useEffect(() => {
    const docRef = doc(db, handle.collection, handle.documentId);
    const unsub = onSnapshot(docRef, (snap) => {
      setExists(snap.exists());
      setLoading(false);
    });
    return unsub;
  }, [handle.collection, handle.documentId]);

  // -- One-time: how many docs in referencingCollection point to this id? --
  useEffect(() => {
    async function checkReferences() {
      const q = query(
        collection(db, referencingCollection),
        where(referencingField, '==', handle.documentId),
      );
      const snap = await getDocs(q);
      setReferencingCount(snap.size);
    }
    checkReferences().catch(console.error);
  }, [handle.documentId, referencingCollection, referencingField]);

  // -- Delete handler -------------
  const handleDelete = async () => {
    const confirmed = window.confirm(
      'Delete this product permanently? This cannot be undone.',
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, handle.collection, handle.documentId));
      router.push(redirectTo);
    } catch (error) {
      console.error('Delete failed: ', error);
      setIsDeleting(false);
      alert('Failed to delete product. Please try again.');
    }
  };

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (loading || referencingCount === null) {
    return <Skeleton className="h-9 w-20" />;
  }

  // ── Document no longer exists ─────────────────────────────────────────────
  if (!exists) return null;

  // ── Referenced by other documents → warn and link to console ─────────────
  if (referencingCount > 0) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="destructive" size="sm" className="gap-1.5" asChild>
              <Link
                href={`https://console.firebase.google.com/project/${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}/firestore/data/${handle.collection}/${handle.documentId}`}
                target="_blank"
              >
                <Trash2 className="h-4 w-4" />
                Delete in Console
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>
              This product is referenced by {referencingCount}{' '}
              {referencingCollection.replace(/s$/, '')}
              {referencingCount !== 1 ? 's' : ''}
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  // ── Safe to delete → show button ────────────────────────────────────────
  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleDelete}
      disabled={isDeleting}
      className="gap-1.5"
    >
      {isDeleting ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Deleting...
        </>
      ) : (
        <>
          <Trash2 className="h-4 w-4" />
          Delete Product
        </>
      )}
    </Button>
  );
}
