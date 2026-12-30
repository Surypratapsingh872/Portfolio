import { useState } from 'react';
import { Github } from 'lucide-react';
import { useGitHubAvatar } from '../hooks/useGitHubAvatar';

interface DynamicProfileAvatarProps {
  username: string;
  fullName: string;
  fallbackUrl?: string;
  shape?: 'circle' | 'rounded';
  priority?: boolean;
  showCaption?: boolean;
  captionLine1?: string;
  captionLine2?: string;
  className?: string;
}

export function DynamicProfileAvatar({
  username,
  fullName,
  fallbackUrl = '/images/sury-portrait.svg',
  shape = 'circle',
  priority = false,
  showCaption = false,
  captionLine1 = 'Satna, Madhya Pradesh',
  captionLine2 = 'AI & Data Science • Class of 2028',
  className = '',
}: DynamicProfileAvatarProps) {
  const { avatarUrl, loading, isFallback, markImageFailed } = useGitHubAvatar(
    username,
    fallbackUrl
  );
  const [imgLoaded, setImgLoaded] = useState(false);

  const isCircle = shape === 'circle';
  const radiusClass = isCircle ? 'rounded-full' : 'rounded-[1.75rem]';

  return (
    <div className={`relative ${className}`}>
      {/* Loading skeleton shimmer */}
      {(loading || !imgLoaded) && (
        <div
          className={`absolute inset-0 z-10 animate-pulse ${radiusClass} border border-[#e11d48]/25 bg-gradient-to-br from-[#24070e] via-[#120408] to-[#070304]`}
          aria-hidden="true"
        />
      )}

      <div
        className={`relative overflow-hidden ${radiusClass} border-2 border-[#e11d48]/45 bg-[#0c0406] shadow-[0_30px_90px_-20px_rgba(225,29,72,0.42)]`}
      >
        <img
          src={avatarUrl}
          alt={`${fullName} — profile picture`}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            if (!isFallback) {
              markImageFailed();
            }
            setImgLoaded(true);
          }}
          className={`aspect-square w-full object-cover object-top transition-opacity duration-500 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {showCaption && !isCircle && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070304] via-[#070304]/55 to-transparent p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#ff2e55]">
              {captionLine1}
            </p>
            <p className="mt-1 font-display text-lg font-bold text-white">{captionLine2}</p>
          </div>
        )}
      </div>

      {/* Subtle live GitHub source indicator */}
      {!loading && !isFallback && (
        <div
          className={`absolute z-20 inline-flex items-center gap-1.5 rounded-full border border-[#e11d48]/45 bg-[#0b0305]/90 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200 backdrop-blur-md ${
            isCircle ? 'bottom-3 right-3 sm:bottom-5 sm:right-5' : 'right-4 top-4'
          }`}
          title={`Dynamically synced from GitHub @${username}`}
        >
          <Github className="h-3 w-3 text-[#ff2e55]" />
          <span>Live Avatar</span>
        </div>
      )}
    </div>
  );
}
