// Card thumbnail: the YouTube frame, or a branded placeholder for Loom videos.
import type { VideoSource } from "@/lib/videos";

export default function VideoThumb({ video }: { video: VideoSource }) {
  return (
    <span className="relative block aspect-video overflow-hidden rounded-xl bg-charcoal">
      {video.type === "youtube" || video.thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={video.type === "youtube" ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` : video.thumb} alt="" width={480} height={video.type === "youtube" ? 360 : 242} loading="lazy" className={`h-full w-full ${video.type === "youtube" ? "object-cover" : "bg-black object-contain"} transition-transform group-hover:scale-105`} />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(ellipse_at_50%_45%,rgba(168,58,196,.45),#0a0a0f_72%)]" aria-hidden="true">
          <span className="flex h-12 w-12 items-center justify-center play-pulse rounded-full bg-purple text-white transition-transform group-hover:scale-110">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" /></svg>
          </span>
        </span>
      )}
    </span>
  );
}
