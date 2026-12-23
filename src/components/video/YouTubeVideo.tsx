import React, { useState } from "react";
import { ExternalLink, Video } from "lucide-react";
import { YOUTUBE_CONFIG } from "@/config/youtube";
import { parseYouTubeUrl } from "@/lib/youtube/youtube-parser";

export interface YouTubeVideoProps {
  videoId?: string;
  url?: string;
  title?: string;
  channelName?: string;
  description?: string;
  onVideoOpened?: () => void;
  className?: string;
  compact?: boolean;
  /** A shorter card title, such as "Mathisipan Video • Lesson 8". The video's own title is then shown under the player. */
  heading?: string;
  /** Without the white card, for a video inside another card. */
  bare?: boolean;
}

export function YouTubeVideo({
  videoId: initialVideoId,
  url,
  title = "Mathisipan Educational Video",
  channelName = "Mathisipan",
  description,
  onVideoOpened,
  className = "",
  compact = false,
  heading,
  bare = false,
}: YouTubeVideoProps) {
  const [hasInteracted, setHasInteracted] = useState(false);

  // Resolve videoId either from prop or by parsing url
  let resolvedVideoId = initialVideoId;
  if (!resolvedVideoId && url) {
    const parsed = parseYouTubeUrl(url);
    if (parsed.isValid && parsed.videoId) {
      resolvedVideoId = parsed.videoId;
    }
  }

  if (!resolvedVideoId) {
    return (
      <div className="p-8 text-center bg-[#F7F9FF] rounded-xl border border-dashed border-[#C9D3EA] text-slate-500 text-sm">
        No valid YouTube video ID provided.
      </div>
    );
  }

  const embedUrl = `${YOUTUBE_CONFIG.mathisipan.embedBaseUrl}/${resolvedVideoId}?rel=0&modestbranding=1`;
  const canonicalWatchUrl = `${YOUTUBE_CONFIG.mathisipan.youtubeBaseUrl}/watch?v=${resolvedVideoId}`;

  const handleInteraction = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      if (onVideoOpened) {
        onVideoOpened();
      }
    }
  };

  return (
    <div
      className={`${bare ? "" : "bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-4 sm:p-5"} ${className}`}
      onClick={handleInteraction}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 mb-3.5">
        <h2 className="flex items-start gap-3 text-lg sm:text-[21px] font-bold text-tuklas-topbar leading-snug min-w-0">
          <Video aria-hidden="true" className="w-6 h-6 text-tuklas-primary shrink-0 mt-0.5" />
          <span className="min-w-0">{heading || title}</span>
        </h2>
        <span className="text-xs font-semibold text-tuklas-badge-amber-text bg-tuklas-badge-amber-bg border border-[#F5D98A] px-2.5 py-1 rounded-full whitespace-nowrap">MATATAG Aligned</span>
      </div>

      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-tuklas-topbar">
        <iframe
          src={embedUrl}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="w-full h-full border-0"
        />
      </div>

      {!compact && (
        <div className="mt-3 text-sm text-slate-600 space-y-1">
          {heading && <p className="font-semibold text-tuklas-topbar leading-snug">{title}</p>}
          {description && <p className="line-clamp-2">{description}</p>}
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Video source: {channelName} • Hosted by YouTube</span>
            <a href={canonicalWatchUrl} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${title} on YouTube`} className="inline-flex items-center gap-1 py-1 font-semibold text-tuklas-primary hover:underline">
              Watch on YouTube
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
