interface EmptyStateProps {
  onAddClick: () => void;
}

export default function EmptyState({ onAddClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 border border-dashed border-zinc-800 rounded-3xl bg-zinc-900/20">
      <div className="h-16 w-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-4 text-zinc-600">
        <svg
          className="h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-white mb-1">No bookmarks yet</h3>
      <p className="text-zinc-500 text-sm max-w-xs text-center mb-6">
        Start building your collection by adding your favorite websites.
      </p>
      <button
        onClick={onAddClick}
        className="px-5 py-2.5 bg-white text-black rounded-xl font-medium text-sm hover:bg-zinc-200 transition-colors"
      >
        Add your first bookmark
      </button>
    </div>
  );
}
