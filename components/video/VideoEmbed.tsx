"use client";

// Click-to-play video. Shows a thumbnail (YouTube, or a Loom poster when set) and
// loads the player only after Play, so pages stay fast and nothing is sent to
// YouTube or Loom until the visitor chooses to watch.
import { useState } from "react";
import { track } from "@/lib/track";
import type { VideoSource } from "@/lib/videos";

export default function VideoEmbed({ video, title }: { video: VideoSource; title: string }) {
  const [playing, setPlaying] = useState(false);
  const src =
    video.type === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`
      : `https://www.loom.com/embed/${video.id}?autoplay=1&hide_owner=true&hide_share=true&hideEmbedTopBar=true`;
  const thumb = video.type === "youtube" ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` : video.thumb ?? null;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-charcoal shadow-xl">
      {playing ? (
        <iframe
          src={src}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setPlaying(true);
            track("video_play", { video: video.id, source: video.type });
          }}
          className="group absolute inset-0 flex h-full w-full items-center justify-center"
          aria-label={`Play video: ${title}`}
        >
          {thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" width={video.type === "youtube" ? 480 : 1280} height={video.type === "youtube" ? 360 : 645} fetchPriority="high" className={`absolute inset-0 h-full w-full ${video.type === "youtube" ? "object-cover" : "bg-black object-contain"} opacity-80 transition-opacity group-hover:opacity-100`} />
          ) : (
            <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(168,58,196,.35),#0a0a0f_70%)]" aria-hidden="true" />
          )}
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-purple text-white shadow-2xl transition-transform group-hover:scale-105" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" /></svg>
          </span>
        </button>
      )}
    </div>
  );
}
