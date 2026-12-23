import React, { useState, useEffect } from "react";
import { ExternalLink, PlayCircle, Search } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { btnLink, btnOutline, btnPrimary, field, fieldLabel, noteError, noteWarn, selectField, textarea } from "@/components/ui/styles";
import { parseYouTubeUrl } from "@/lib/youtube/youtube-parser";
import { YOUTUBE_CONFIG, MATHISIPAN_CURATED_VIDEOS } from "@/config/youtube";
import type { YouTubeSearchResult, YouTubeValidationResult } from "@/lib/youtube/youtube-types";

const TOPICS = ["Integers", "Adding Integers", "Subtracting Integers", "Comparing Integers", "Absolute Value"];

/** The picture of a video. When it cannot be loaded, the play sign behind it stays. */
function Thumbnail({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-[#E7EEFD] text-tuklas-primary">
      <PlayCircle aria-hidden="true" className="w-9 h-9" />
      {url && !failed && <img src={url} alt="" loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 w-full h-full object-cover" />}
    </span>
  );
}

/** The chosen video, to play before it is added. */
function VideoCheck({ video }: { video: { videoId: string; title: string; url: string; channelName: string } }) {
  return (
    <div data-testid="video-check">
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
        <iframe
          src={`${YOUTUBE_CONFIG.mathisipan.embedBaseUrl}/${video.videoId}?rel=0`}
          title={video.title || "YouTube video"}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
      {video.title && <p className="mt-2.5 text-[15px] font-semibold text-tuklas-topbar leading-snug">{video.title}</p>}
      <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-4">
        <p className="text-sm text-slate-600">{video.channelName}</p>
        <a href={video.url} target="_blank" rel="noopener noreferrer" className={btnLink}>Open on YouTube<ExternalLink className="w-4 h-4" /></a>
      </div>
    </div>
  );
}

export interface YouTubeResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddResource: (resource: {
    type: "YOUTUBE";
    title: string;
    url: string;
    youtubeId: string;
    channelName?: string;
    thumbnailUrl?: string;
    description?: string;
    duration?: string;
    notes?: string;
    metadata?: string;
  }) => void;
  lessonTitle?: string;
  defaultGrade?: number;
}

export function YouTubeResourceModal({
  isOpen,
  onClose,
  onAddResource,
  lessonTitle = "",
  defaultGrade = 7,
}: YouTubeResourceModalProps) {
  const [activeTab, setActiveTab] = useState<"search" | "url">("search");

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<number>(defaultGrade);
  const [searchResults, setSearchResults] = useState<YouTubeSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);

  // Manual URL state
  const [manualUrl, setManualUrl] = useState("");
  const [manualValidation, setManualValidation] = useState<YouTubeValidationResult | null>(null);

  // Selected for preview & attach
  const [selectedVideo, setSelectedVideo] = useState<{
    videoId: string;
    title: string;
    url: string;
    channelName: string;
    thumbnailUrl: string;
    notes?: string;
  } | null>(null);

  // Initialize search with curated videos matching grade or query
  useEffect(() => {
    if (isOpen) {
      handleSearch(searchQuery || lessonTitle || "integers");
    }
  }, [isOpen, selectedGrade]);

  if (!isOpen) return null;

  const handleSearch = async (term: string) => {
    setIsSearching(true);
    setSearchMessage(null);
    try {
      const res = await fetch(
        `/api/youtube/search?query=${encodeURIComponent(term)}&grade=${selectedGrade}`
      );
      if (res.ok) {
        const json = await res.json();
        setSearchResults(json.data?.items || []);
        if (json.data?.message) {
          setSearchMessage(json.data.message);
        }
      } else {
        // Fallback to local curated list
        const fallback = MATHISIPAN_CURATED_VIDEOS.filter(
          (v) => v.gradeLevel === selectedGrade || v.title.toLowerCase().includes(term.toLowerCase())
        ).map((v) => ({
          id: v.id,
          videoId: v.videoId,
          title: v.title,
          description: v.description,
          channelName: v.channelName,
          thumbnailUrl: `${YOUTUBE_CONFIG.mathisipan.thumbnailBaseUrl}/${v.videoId}/hqdefault.jpg`,
          embedUrl: `${YOUTUBE_CONFIG.mathisipan.embedBaseUrl}/${v.videoId}`,
          canonicalUrl: `${YOUTUBE_CONFIG.mathisipan.youtubeBaseUrl}/watch?v=${v.videoId}`,
          duration: v.duration,
          source: "MATHISIPAN_CURATED" as const,
          isMathisipan: true,
        }));
        setSearchResults(fallback);
      }
    } catch {
      setSearchMessage("The video search is not available right now. You can paste a YouTube link instead.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleManualValidate = () => {
    const result = parseYouTubeUrl(manualUrl);
    setManualValidation(result);
    if (result.isValid && result.videoId) {
      setSelectedVideo({
        videoId: result.videoId,
        title: result.title || "",
        url: result.canonicalUrl || manualUrl,
        channelName: "", // the link does not say whose video it is, so the teacher writes it
        thumbnailUrl: result.thumbnailUrl || "",
        notes: "",
      });
    } else setSelectedVideo(null);
  };

  const handleSelectSearchResult = (item: YouTubeSearchResult) => {
    setSelectedVideo({
      videoId: item.videoId,
      title: item.title,
      url: item.canonicalUrl,
      channelName: item.channelName,
      thumbnailUrl: item.thumbnailUrl,
      notes: item.description,
    });
  };

  const handleConfirmAttach = () => {
    if (!selectedVideo) return;

    onAddResource({
      type: "YOUTUBE",
      title: selectedVideo.title.trim() || "YouTube video",
      url: selectedVideo.url,
      youtubeId: selectedVideo.videoId,
      channelName: selectedVideo.channelName.trim() || "YouTube",
      thumbnailUrl: selectedVideo.thumbnailUrl,
      description: selectedVideo.notes,
      notes: selectedVideo.notes,
      metadata: JSON.stringify({
        provider: "YOUTUBE",
        channelName: selectedVideo.channelName.trim() || "YouTube",
        thumbnailUrl: selectedVideo.thumbnailUrl,
        attachedAt: new Date().toISOString(),
      }),
    });

    handleClose();
  };

  const handleClose = () => {
    setSelectedVideo(null);
    setManualUrl("");
    setManualValidation(null);
    onClose();
  };
  // a video chosen in one tab is not added from the other one
  const switchTab = (tab: "search" | "url") => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setSelectedVideo(null);
    setManualValidation(null);
  };

  return (
    <Dialog
      title="Add a YouTube Video"
      text="Play the video first to make sure it fits the lesson."
      wide
      onClose={handleClose}
      footer={
        <>
          <button type="button" onClick={handleClose} className={btnOutline}>Cancel</button>
          <button type="button" onClick={handleConfirmAttach} disabled={!selectedVideo} className={btnPrimary}>Add Video</button>
        </>
      }
    >
      <Tabs idBase="video" label="How to find the video" value={activeTab} onChange={switchTab} items={[{ id: "search", label: "Search Mathisipan" }, { id: "url", label: "Paste a Link" }]} />
      <TabPanel idBase="video" value={activeTab} className="pt-4 space-y-4">
        {searchMessage && <p className={noteWarn}>{searchMessage}</p>}

        {activeTab === "search" ? (
          <>
            <form onSubmit={(e) => { e.preventDefault(); handleSearch(searchQuery); }} className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_130px_auto] gap-2.5">
              <span className="relative max-sm:col-span-2">
                <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-500" />
                <input type="search" aria-label="Search videos" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="e.g. Integers" className={`${field} pl-10!`} />
              </span>
              <select aria-label="Grade" value={selectedGrade} onChange={(e) => setSelectedGrade(Number(e.target.value))} className={selectField}>
                {[7, 8, 9, 10].map((g) => <option key={g} value={g}>Grade {g}</option>)}
              </select>
              <button type="submit" disabled={isSearching} className={btnPrimary}>{isSearching ? "Searching…" : "Search"}</button>
            </form>
            <div className="flex flex-wrap items-center gap-2">
              {TOPICS.map((topic) => (
                <button key={topic} type="button" onClick={() => { setSearchQuery(topic); handleSearch(topic); }} className="min-h-[34px] px-3 rounded-full border border-[#C9D3EA] bg-white text-sm font-medium text-tuklas-topbar hover:border-tuklas-primary hover:text-tuklas-primary">{topic}</button>
              ))}
            </div>
            {searchResults.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#C9D3EA] bg-[#F8FAFF] px-4 py-8 text-center text-sm text-slate-600">{isSearching ? "Searching…" : "No videos found. Try other words, or paste a YouTube link."}</p>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {searchResults.map((item) => {
                  const chosen = selectedVideo?.videoId === item.videoId;
                  if (chosen) return <li key={item.videoId} className="sm:col-span-2 rounded-xl border-2 border-tuklas-primary bg-[#F7FAFF] p-3"><VideoCheck video={selectedVideo!} /></li>;
                  return (
                    <li key={item.videoId}>
                      <button type="button" onClick={() => handleSelectSearchResult(item)} className="block w-full h-full rounded-xl border border-[#D9E2F5] bg-white p-3 text-left hover:border-tuklas-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tuklas-primary">
                        <Thumbnail url={item.thumbnailUrl} />
                        <span className="mt-2.5 block text-sm font-semibold text-tuklas-topbar leading-snug">{item.title}</span>
                        <span className="mt-1 block text-sm text-slate-600">{[item.channelName, item.duration].filter(Boolean).join(" • ")}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        ) : (
          <>
            <form onSubmit={(e) => { e.preventDefault(); handleManualValidate(); }}>
              <label htmlFor="video-address" className={fieldLabel}>YouTube link</label>
              <div className="flex gap-2.5">
                <input id="video-address" type="text" value={manualUrl} onChange={(e) => setManualUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." className={`${field} flex-1 min-w-0`} />
                <button type="submit" disabled={!manualUrl.trim()} className={btnOutline}>Check Link</button>
              </div>
              <p className="mt-1.5 text-sm text-slate-600">Watch links, short youtu.be links and Shorts all work.</p>
            </form>
            {manualValidation && !manualValidation.isValid && <p role="alert" className={noteError}>{manualValidation.error}</p>}
            {manualValidation?.isValid && selectedVideo && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <VideoCheck video={selectedVideo} />
                <div className="space-y-3.5">
                  <div><label htmlFor="video-title" className={fieldLabel}>Video title</label><input id="video-title" type="text" value={selectedVideo.title} onChange={(e) => setSelectedVideo({ ...selectedVideo, title: e.target.value })} placeholder="Title learners will see" className={field} /></div>
                  <div><label htmlFor="video-owner" className={fieldLabel}>Channel name</label><input id="video-owner" type="text" value={selectedVideo.channelName} onChange={(e) => setSelectedVideo({ ...selectedVideo, channelName: e.target.value })} placeholder="e.g. Mathisipan" className={field} /></div>
                  <div><label htmlFor="video-note" className={fieldLabel}>Note for learners (optional)</label><textarea id="video-note" rows={2} value={selectedVideo.notes ?? ""} onChange={(e) => setSelectedVideo({ ...selectedVideo, notes: e.target.value })} placeholder="What to watch for" className={textarea} /></div>
                </div>
              </div>
            )}
          </>
        )}
      </TabPanel>
    </Dialog>
  );
}
