"use client";

import { User } from "@supabase/supabase-js";
import { useState } from "react";
import { useBookmarks } from "@/hooks/useBookmarks";
import Toast from "@/components/Toast";
import SearchBar from "@/components/SearchBar";
import AddBookmarkModal from "@/components/AddBookmarkModal";
import BookmarkCard from "@/components/BookmarkCard";
import EmptyState from "@/components/EmptyState";

interface BookmarkManagerProps {
  user: User;
}

export default function BookmarkManager({ user }: BookmarkManagerProps) {
  const {
    bookmarks,
    filteredBookmarks,
    searchTerm,
    setSearchTerm,
    loading,
    adding,
    toast,
    addBookmark,
    deleteBookmark,
  } = useBookmarks(user.id);

  const [showAddForm, setShowAddForm] = useState(false);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Delete this bookmark?")) return;
    deleteBookmark(id);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-6 py-8 mt-16">
      <Toast message={toast} />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
            Library
          </h1>
          <p className="text-zinc-400 text-sm">
            {bookmarks.length} {bookmarks.length === 1 ? "item" : "items"} saved
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <SearchBar value={searchTerm} onChange={setSearchTerm} />
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center justify-center h-10 w-10 md:w-auto md:px-4 md:py-2 bg-white text-black rounded-xl hover:bg-zinc-200 transition-colors shadow-lg shadow-white/5 active:scale-95"
          >
            <svg
              className="h-5 w-5 md:mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span className="hidden md:inline font-medium text-sm">New</span>
          </button>
        </div>
      </div>

      {/* Modal */}
      <AddBookmarkModal
        open={showAddForm}
        onClose={() => setShowAddForm(false)}
        onAdd={addBookmark}
        adding={adding}
      />

      {/* Content */}
      {!loading && bookmarks.length === 0 && (
        <EmptyState onAddClick={() => setShowAddForm(true)} />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBookmarks.map((bookmark, index) => (
          <BookmarkCard
            key={bookmark.id}
            bookmark={bookmark}
            index={index}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}
