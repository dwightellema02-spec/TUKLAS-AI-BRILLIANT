/**
 * Tuklas AI - YouTube settings and the Math Isip videos
 * Phase 13. The channel is "Math Isip"; "mathisipan" is only the name the code has used for it since then.
 *
 * Centralized configuration for educational video embedding,
 * channel verification, search limits, and the list of Math Isip videos.
 */
import { MATH_ISIP_VIDEOS } from "../lib/curriculum/math-isip-videos";

export interface MathisipanCuratedVideo {
  id: string;
  videoId: string;
  title: string;
  description: string;
  channelName: string;
  channelId: string;
  channelHandle: string;
  gradeLevel: number;
  termNumber: number;
  unitCode: string;
  skillId?: string;
  duration: string;
  tags: string[];
}

export const YOUTUBE_CONFIG = {
  provider: "YOUTUBE" as const,
  mathisipan: {
    channelName: "Math Isip",
    channelHandle: "@MathIsip",
    channelId: "UCbRqcwP8oO2NK0z29FyLrnA",
    attributionLabel: "Video source: Math Isip",
    youtubeBaseUrl: "https://www.youtube.com",
    embedBaseUrl: "https://www.youtube-nocookie.com/embed",
    thumbnailBaseUrl: "https://img.youtube.com/vi",
  },
  search: {
    maxResults: 12,
    debounceMs: 350,
    cacheTtlMs: 10 * 60 * 1000, // 10 minutes memory cache
    defaultQuery: "Math Isip Grade 7 Mathematics",
  },
  quotas: {
    maxQueriesPerMinute: 30,
  },
};

/** The videos a teacher can search without an internet search key. Real videos only: every id was read from the channel. */
export const MATHISIPAN_CURATED_VIDEOS: MathisipanCuratedVideo[] = MATH_ISIP_VIDEOS.map((x) => ({
  id: `mth_${x.videoId}`,
  videoId: x.videoId,
  title: x.title,
  description: `Grade ${x.grade} MATATAG, Term ${x.term}, Week ${x.week}. In Tagalog.`,
  channelName: YOUTUBE_CONFIG.mathisipan.channelName,
  channelId: YOUTUBE_CONFIG.mathisipan.channelId,
  channelHandle: YOUTUBE_CONFIG.mathisipan.channelHandle,
  gradeLevel: x.grade,
  termNumber: x.term,
  unitCode: "",
  duration: x.duration,
  tags: x.tags,
}));
