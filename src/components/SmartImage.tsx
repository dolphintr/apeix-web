import React, { useEffect, useState } from 'react';
import { createSvgFallback } from '../utils/imageFallback';

interface SmartImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  fallbackTitle,
  fallbackSubtitle = 'apeix.com.tr',
  alt,
  className = '',
  ...rest
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const effectiveSrc =
    !src || !src.trim() || failed
      ? createSvgFallback(fallbackTitle, fallbackSubtitle)
      : src;

  return (
    <img
      src={effectiveSrc}
      alt={alt || fallbackTitle}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={className}
      {...rest}
    />
  );
};
