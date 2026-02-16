import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Header from "@/components/Header";
import BookmarkManager from "@/components/BookmarkManager";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-indigo-500/30">
      {/* Subtle background glow */}
      <div className="fixed top-0 left-0 right-0 h-96 bg-gradient-to-b from-zinc-900/20 to-transparent pointer-events-none" />

      <div className="relative z-10">
        <Header user={user} />
        <BookmarkManager user={user} />
      </div>
    </div>
  );
}
