'use client';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Check, Loader2, Save } from 'lucide-react';
import React, { Suspense, useState } from 'react';

interface PublishButtonProps {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

function PublishButtonContent({
  variant = 'default',
  size = 'default',
}: PublishButtonProps) {
  const [isPublishing, setIsPublishing] = useState(false);
  const [justPublished, setjustPublished] = useState(false);

  // Get the document to check if it's a draft

  //Check if the document is a draft by looking at the id

  // Only show button if there's a draft to publish
  // if (!isDraft && !justPublished) {
  //     return null
  // }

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
      onClick={() => console.log('Publishing...')}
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

function PublishButtonSkeleton() {
  return <Skeleton className="h-10 w-[140px]" />;
}

const PublishButton = (props: PublishButtonProps) => {
  return (
    <Suspense fallback={<PublishButtonSkeleton />}>
      <PublishButtonContent {...props} />
    </Suspense>
  );
};

export default PublishButton;
