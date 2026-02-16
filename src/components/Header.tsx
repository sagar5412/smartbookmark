"use client";

import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface HeaderProps {
  user: User;
}

export default function Header({ user }: HeaderProps) {
  const supabase = createClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const displayName = user.user_metadata?.full_name || user.email || "User";
  const avatarUrl = user.user_metadata?.avatar_url;

  return (
    <header className="sticky top-0 left-0 right-0 z-50 h-16 flex items-center bg-black border-b border-white/[0.08]">
      <div className="w-full max-w-6xl mx-auto px-4 md:px-6 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3 group cursor-pointer hover:opacity-80 transition-opacity">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/10 text-white">
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
              />
            </svg>
          </div>
          <div>
            <span className="block font-semibold text-sm tracking-wide text-white leading-tight">
              Smart Bookmark
            </span>
            <span className="block text-[10px] text-zinc-500 font-medium tracking-wider uppercase">
              Beta
            </span>
          </div>
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-900 transition-colors border border-transparent hover:border-zinc-800"
          >
            <div className="hidden sm:flex flex-col items-end mr-1">
              <span className="text-xs font-medium text-white">
                {displayName}
              </span>
              <span className="text-[10px] text-zinc-500">{user.email}</span>
            </div>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                className="h-8 w-8 rounded-full object-cover ring-2 ring-zinc-800"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-medium text-zinc-400 ring-2 ring-zinc-800">
                {displayName.charAt(0)}
              </div>
            )}
            <svg
              className={`h-4 w-4 text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {/* Dropdown */}
          {open && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setOpen(false)}
              />
              <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-zinc-950 border border-zinc-800 shadow-2xl overflow-hidden z-50 animate-enter origin-top-right ring-1 ring-black/5">
                <div className="p-2 border-b border-zinc-900">
                  <p className="px-3 py-2 text-xs text-zinc-400 font-medium truncate">
                    Signed in as <br />{" "}
                    <span className="text-white">{user.email}</span>
                  </p>
                </div>
                <div className="p-1">
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition-colors flex items-center gap-2 group"
                  >
                    <svg
                      className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    Sign out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
