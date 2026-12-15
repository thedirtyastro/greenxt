import React, { useState } from 'react';
import { Sun } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  caption?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  caption,
  priority = false,
  className = '',
  imgClassName = '',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure
      className={`group relative overflow-hidden rounded-[24px] bg-[#E8EFEA] shadow-[0_18px_46px_-22px_rgba(11,25,18,0.22)] ring-1 ring-[#0B1912]/8 ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full min-h-[240px] w-full flex-col items-center justify-center bg-[#ECF2ED] p-6 text-center">
          <Sun className="mb-3 h-10 w-10 text-[#10B981]" aria-hidden="true" />
          <p className="text-sm font-medium text-[#4F6358]">{alt}</p>
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-t from-[#0A1510]/45 via-transparent to-transparent"
      />

      {caption && (
        <figcaption className="pointer-events-none absolute bottom-3.5 left-3.5 rounded-full bg-[#0A1510]/65 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md ring-1 ring-white/20">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
