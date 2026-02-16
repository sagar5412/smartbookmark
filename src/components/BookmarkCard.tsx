import { Bookmark } from "@/types/bookmark";

interface BookmarkCardProps {
  bookmark: Bookmark;
  index: number;
  onDelete: (id: string, e: React.MouseEvent) => void;
}

function getDomain(urlStr: string) {
  try {
    return new URL(urlStr).hostname.replace("www.", "");
  } catch {
    return urlStr;
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function BookmarkCard({
  bookmark,
  index,
  onDelete,
}: BookmarkCardProps) {
  return (
    <div
      className="group relative flex flex-col justify-between h-32 p-5 bg-zinc-900/40 border border-white/[0.04] rounded-2xl hover:bg-zinc-900/80 hover:border-white/[0.08] hover:shadow-xl transition-all duration-300 cursor-pointer animate-enter overflow-hidden"
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={() => window.open(bookmark.url, "_blank")}
    >
      {/* Delete */}
      <button
        onClick={(e) => onDelete(bookmark.id, e)}
        className="absolute top-4 right-4 p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      </button>

      <div className="flex items-start gap-4">
        {/* Favicon */}
        <div className="h-10 w-10 rounded-xl bg-zinc-800/50 flex items-center justify-center shrink-0 border border-white/[0.05]">
          <img
            src={`https://www.google.com/s2/favicons?domain=${getDomain(bookmark.url)}&sz=64`}
            alt=""
            className="h-5 w-5 rounded-sm opacity-80 group-hover:opacity-100 transition-opacity"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/globe.svg";
              (e.target as HTMLImageElement).style.opacity = "0.4";
            }}
          />
        </div>

        <div className="flex-1 min-w-0 pr-6">
          <h3 className="text-base font-medium text-zinc-200 group-hover:text-white truncate transition-colors">
            {bookmark.title}
          </h3>
          <p className="text-xs text-zinc-500 mt-1 truncate group-hover:text-zinc-400 transition-colors">
            {getDomain(bookmark.url)}
          </p>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
        <span className="text-[10px] uppercase tracking-wider text-zinc-600 font-medium">
          {formatDate(bookmark.created_at)}
        </span>
        <div className="h-6 w-6 rounded-full bg-white/5 flex items-center justify-center">
          <svg
            className="h-3 w-3 text-zinc-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14 5l7 7m0 0l-7 7m7-7H3"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
