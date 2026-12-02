import React, { useState } from 'react';
import { PNG_ASSETS, type PngAssetKey } from '../data/pngAssets';

interface SafePngProps
  extends Omit<
    React.ImgHTMLAttributes<HTMLImageElement>,
    'src' | 'width' | 'height'
  > {
  assetKey: PngAssetKey;
  eager?: boolean;
  decorative?: boolean;
}

export function SafePng({
  assetKey,
  eager = false,
  decorative = false,
  alt,
  className,
  style,
  ...rest
}: SafePngProps) {
  const [hidden, setHidden] = useState(false);
  const meta = PNG_ASSETS[assetKey];

  if (!meta || hidden) return null;

  return (
    <img
      src={meta.src}
      width={meta.width}
      height={meta.height}
      alt={decorative ? '' : alt ?? ''}
      aria-hidden={decorative ? true : undefined}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHidden(true)}
      className={className}
      style={style}
      {...rest}
    />
  );
}

interface SafePhotoProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallbackLabel?: string;
  eager?: boolean;
}

export function SafePhoto({
  src,
  alt,
  fallbackLabel,
  eager = false,
  className,
  style,
  ...rest
}: SafePhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[#2a1720] text-[var(--ivory)]/70 text-xs tracking-wide ${className ?? ''}`}
        style={style}
      >
        <span>{fallbackLabel ?? alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={style}
      {...rest}
    />
  );
}
