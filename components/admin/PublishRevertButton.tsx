'use client';

import { db } from '@/lib/firebase';
import { deleteDoc, doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import { Check, Loader2, Save, Undo2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DocumentHandle {
  collection: string; // e.g. "products"
  documentId: string;
}

/**
 * Firebase has no native draft/publish concept.
 * We model it with two sub-collections:
 *
 *   {collection}/{documentId}            ← published document
 *   {collection}_drafts/{documentId}     ← working draft (e.g. "products_drafts")
 *
 * "Publish"  = copy draft → published, then delete draft
 * "Revert"   = delete draft (restores to published state)
 */

function draftsCollection(col: string) {
  return `${col}_drafts`;
}

// ─── Shared hook ──────────────────────────────────────────────────────────────

function useDraftState(handle: DocumentHandle) {
  const [hasDraft, setHasDraft] = useState<boolean | null>(null); // null = loading

  useEffect(() => {
    const draftRef = doc(
      db,
      draftsCollection(handle.collection),
      handle.documentId,
    );
    const unsub = onSnapshot(draftRef, (snap) => {
      setHasDraft(snap.exists());
    });
    return unsub;
  }, [handle.collection, handle.documentId]);

  return hasDraft;
}

// ─── PublishButton ────────────────────────────────────────────────────────────

interface PublishButtonProps {
  handle: DocumentHandle;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export function PublishButton({
  handle,
  variant = 'default',
  size = 'default',
}: PublishButtonProps) {
  const hasDraft = useDraftState(handle);
  const [isPublishing, setIsPublishing] = useState(false);
  const [justPublished, setJustPublished] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clean up timer on unmount
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const draftRef = doc(
        db,
        draftsCollection(handle.collection),
        handle.documentId,
      );
      const publishedRef = doc(db, handle.collection, handle.documentId);

      const draftSnap = await getDoc(draftRef);
      if (!draftSnap.exists()) return;

      // Copy draft data → published document, then remove draft
      await setDoc(publishedRef, draftSnap.data());
      await deleteDoc(draftRef);

      setJustPublished(true);
      timerRef.current = setTimeout(() => setJustPublished(false), 2000);
    } catch (error) {
      console.error('Failed to publish:', error);
    } finally {
      setIsPublishing(false);
    }
  };

  // Loading
  if (hasDraft === null) return <Skeleton className="h-10 w-[140px]" />;

  // No draft — nothing to publish
  if (!hasDraft && !justPublished) return null;

  if (justPublished) {
    return (
      <Button variant={variant} size={size} disabled className="min-w-[140px]">
        <Check className="mr-2 h-4 w-4 text-green-500" />
        Published!
      </Button>
    );
  }

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handlePublish}
      disabled={isPublishing}
      className="min-w-[140px]"
    >
      {isPublishing ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Publishing...
        </>
      ) : (
        <>
          <Save className="mr-2 h-4 w-4" />
          Publish
        </>
      )}
    </Button>
  );
}

// ─── RevertButton ─────────────────────────────────────────────────────────────

interface RevertButtonProps {
  handle: DocumentHandle;
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export function RevertButton({ handle, size = 'icon' }: RevertButtonProps) {
  const hasDraft = useDraftState(handle);
  const [isReverting, setIsReverting] = useState(false);
  const [justReverted, setJustReverted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleRevert = async () => {
    const confirmed = window.confirm(
      'Discard all unsaved changes? This cannot be undone.',
    );
    if (!confirmed) return;

    setIsReverting(true);
    try {
      const draftRef = doc(
        db,
        draftsCollection(handle.collection),
        handle.documentId,
      );
      await deleteDoc(draftRef);

      setJustReverted(true);
      timerRef.current = setTimeout(() => setJustReverted(false), 2000);
    } catch (error) {
      console.error('Failed to revert:', error);
    } finally {
      setIsReverting(false);
    }
  };

  // Loading or no draft → nothing to revert
  if (hasDraft === null || (!hasDraft && !justReverted)) return null;

  if (justReverted) {
    return (
      <Button variant="outline" size={size} disabled>
        <Check className="h-4 w-4 text-green-500" />
      </Button>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="destructive"
          size={size}
          onClick={handleRevert}
          disabled={isReverting}
        >
          {isReverting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Undo2 className="h-4 w-4" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>Discard changes</p>
      </TooltipContent>
    </Tooltip>
  );
}
