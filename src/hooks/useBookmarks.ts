"use client";

import { createClient } from "@/lib/supabase/client";
import { Bookmark } from "@/types/bookmark";
import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
  useId,
} from "react";

// Browser-native cross-tab sync channel
const SYNC_CHANNEL = "smart-bookmark-sync";

type SyncMessage =
  | { type: "BOOKMARK_ADDED"; bookmark: Bookmark }
  | { type: "BOOKMARK_DELETED"; id: string };

export function useBookmarks(userId: string) {
  const supabaseRef = useRef(createClient());
  const supabase = supabaseRef.current;
  const hookId = useId();

  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Derived: filtered bookmarks
  const filteredBookmarks = useMemo(() => {
    if (!searchTerm.trim()) return bookmarks;
    const term = searchTerm.toLowerCase();
    return bookmarks.filter(
      (b) =>
        b.title.toLowerCase().includes(term) ||
        b.url.toLowerCase().includes(term),
    );
  }, [searchTerm, bookmarks]);

  // Fetch on mount
  useEffect(() => {
    const fetchBookmarks = async () => {
      const { data, error } = await supabase
        .from("bookmarks")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) setBookmarks(data);
      setLoading(false);
    };
    fetchBookmarks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Cross-tab sync via BroadcastChannel (browser-native) ──────────
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;

    const bc = new BroadcastChannel(SYNC_CHANNEL);
    console.log(
      "[Smart Bookmark] BroadcastChannel listening for cross-tab sync",
    );

    bc.onmessage = (event: MessageEvent<SyncMessage>) => {
      const msg = event.data;
      console.log("[Smart Bookmark] Cross-tab sync event:", msg.type);

      if (msg.type === "BOOKMARK_ADDED") {
        setBookmarks((prev) => {
          if (prev.some((b) => b.id === msg.bookmark.id)) return prev;
          return [msg.bookmark, ...prev];
        });
        showToast("Synced from another tab");
      } else if (msg.type === "BOOKMARK_DELETED") {
        setBookmarks((prev) => prev.filter((b) => b.id !== msg.id));
        showToast("Deleted from another tab");
      }
    };

    return () => bc.close();
  }, [showToast]);

  // Helper: broadcast to other tabs
  const broadcastToTabs = useCallback((msg: SyncMessage) => {
    if (typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel(SYNC_CHANNEL);
    bc.postMessage(msg);
    bc.close();
  }, []);

  // ─── Supabase Realtime (for cross-device sync) ─────────────────────
  useEffect(() => {
    const channelName = `bookmarks-${hookId}-${Date.now()}`;
    console.log("[Smart Bookmark] Supabase realtime channel:", channelName);

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookmarks" },
        (payload) => {
          console.log("[Smart Bookmark] Realtime event:", payload.eventType);

          if (payload.eventType === "INSERT") {
            const newBookmark = payload.new as Bookmark;
            if (newBookmark.user_id !== userId) return;
            setBookmarks((prev) => {
              if (prev.some((b) => b.id === newBookmark.id)) return prev;
              return [newBookmark, ...prev];
            });
          } else if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as { id: string }).id;
            setBookmarks((prev) => prev.filter((b) => b.id !== deletedId));
          }
        },
      )
      .subscribe((status, err) => {
        console.log("[Smart Bookmark] Realtime status:", status);
        if (err) console.error("[Smart Bookmark] Realtime error:", err);
      });

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // ─── Add ───────────────────────────────────────────────────────────
  const addBookmark = useCallback(
    async (title: string, url: string) => {
      setAdding(true);
      let finalUrl = url.trim();
      if (!/^https?:\/\//i.test(finalUrl)) finalUrl = "https://" + finalUrl;

      const { data, error } = await supabase
        .from("bookmarks")
        .insert({ title: title.trim(), url: finalUrl, user_id: userId })
        .select()
        .single();

      if (!error && data) {
        setBookmarks((prev) => {
          if (prev.some((b) => b.id === data.id)) return prev;
          return [data, ...prev];
        });
        showToast("Bookmark saved");
        // Notify other tabs
        broadcastToTabs({ type: "BOOKMARK_ADDED", bookmark: data });
      } else {
        showToast("Error saving bookmark");
      }
      setAdding(false);
      return !error;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId, showToast, broadcastToTabs],
  );

  // ─── Delete ────────────────────────────────────────────────────────
  const deleteBookmark = useCallback(
    async (id: string) => {
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
      const { error } = await supabase.from("bookmarks").delete().eq("id", id);

      if (error) {
        const { data } = await supabase
          .from("bookmarks")
          .select("*")
          .order("created_at", { ascending: false });
        if (data) setBookmarks(data);
        showToast("Failed to delete");
      } else {
        showToast("Bookmark deleted");
        // Notify other tabs
        broadcastToTabs({ type: "BOOKMARK_DELETED", id });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [showToast, broadcastToTabs],
  );

  return {
    bookmarks,
    filteredBookmarks,
    searchTerm,
    setSearchTerm,
    loading,
    adding,
    toast,
    addBookmark,
    deleteBookmark,
  };
}
