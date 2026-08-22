import React, { useEffect, useState } from 'react';
import { getImageObjectUrl } from '../../lib/imageStorage';
import { Image as ImageIcon } from 'lucide-react';

interface StoredImageViewProps {
  src?: string;
  alt?: string;
  className?: string;
  fallbackText?: string;
}

export function StoredImageView({ src, alt = '', className = '', fallbackText }: StoredImageViewProps) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setHasError(false);

    if (!src) {
      setObjectUrl(null);
      setIsLoading(false);
      return;
    }

    if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:') || src.startsWith('blob:')) {
      setObjectUrl(src);
      setIsLoading(false);
      return;
    }

    // Retrieve from IndexedDB
    getImageObjectUrl(src)
      .then((url) => {
        if (isMounted) {
          if (url) {
            setObjectUrl(url);
          } else {
            setHasError(true);
          }
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setHasError(true);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [src]);

  if (isLoading) {
    return <div className={`bg-neutral-800/80 animate-pulse ${className}`} />;
  }

  if (!objectUrl || hasError) {
    return (
      <div className={`bg-neutral-800/80 border border-white/10 flex flex-col items-center justify-center text-white/30 p-2 text-[10px] ${className}`}>
        <ImageIcon className="w-5 h-5 mb-1 text-white/20" />
        <span>{fallbackText || 'بدون تصویر'}</span>
      </div>
    );
  }

  return (
    <img
      src={objectUrl}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
    />
  );
}

