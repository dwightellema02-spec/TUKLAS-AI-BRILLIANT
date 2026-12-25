import React, { useState } from "react";
import { ImageIcon } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { SectionHeading } from "../SectionHeading";

export interface ImageBlockProps {
  title?: string;
  content: string; // URL or caption
  metadata?: string; // JSON with alt, caption, url
}

export function ImageBlock({ title, content, metadata }: ImageBlockProps) {
  const [imageError, setImageError] = useState(false);

  let parsedMeta: { url?: string; alt?: string; caption?: string } = {};
  if (metadata) {
    try {
      parsedMeta = JSON.parse(metadata);
    } catch {
      parsedMeta = {};
    }
  }

  const imageUrl = parsedMeta.url || (content.startsWith("http") || content.startsWith("/") ? content : "");
  const altText = parsedMeta.alt || title || "Educational diagram";
  const caption = parsedMeta.caption || (content !== imageUrl ? content : "");

  return (
    <div className="space-y-4">
      {title && <SectionHeading icon={<ImageIcon />} title={title} />}

      <figure className="rounded-xl border border-[#D9E2F5] bg-[#F7F9FF] p-3 sm:p-5 text-center">
        {imageUrl && !imageError ? (
          <img
            src={imageUrl}
            alt={altText}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="max-h-[420px] w-auto max-w-full mx-auto rounded-lg object-contain"
          />
        ) : (
          <div className="py-10 px-6 flex flex-col items-center justify-center bg-white rounded-lg border border-dashed border-[#C9D3EA]">
            <span className="w-12 h-12 rounded-full bg-[#E7EEFD] flex items-center justify-center text-tuklas-primary mb-2">
              <ImageIcon className="w-6 h-6" />
            </span>
            <p className="text-sm font-semibold text-tuklas-topbar">{title || "Educational Illustration"}</p>
            <p className="text-sm text-slate-500 mt-0.5">{altText}</p>
          </div>
        )}

        {caption && (
          <figcaption className="text-sm sm:text-[15px] mt-3 max-w-2xl mx-auto">
            <MathText content={caption} />
          </figcaption>
        )}
      </figure>
    </div>
  );
}
