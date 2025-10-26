"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewPostPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const payload: any = {
      title: form.get("title"),
      content: form.get("content"),
      cover_image_url: form.get("cover_image_url") || undefined,
      location: form.get("location") || undefined,
      visited_at: form.get("visited_at") || undefined,
    };

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to create post");
      router.push(`/p/${json.data.slug}`);
      router.refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold mb-4">New Spain Trip Post</h1>
      <p className="text-zinc-600 mb-6">Share a story, add a photo link, and mark where and when you visited.</p>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Title *</label>
          <input name="title" required className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-zinc-400" placeholder="Sunset in Seville" />
        </div>
        <div>
          <label className="block text-sm font-medium">Story *</label>
          <textarea name="content" required rows={8} className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-zinc-400" placeholder="Write about your experience..." />
        </div>
        <div>
          <label className="block text-sm font-medium">Cover Image URL</label>
          <input name="cover_image_url" type="url" className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2" placeholder="https://images.example.com/seville.jpg" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Location</label>
            <input name="location" className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2" placeholder="Seville, Spain" />
          </div>
          <div>
            <label className="block text-sm font-medium">Visited Date</label>
            <input name="visited_at" type="date" className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2" />
          </div>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <button disabled={loading} className="rounded-full bg-black text-white px-5 py-2 hover:bg-zinc-800 disabled:opacity-50">
            {loading ? "Publishing..." : "Publish"}
          </button>
          <button type="button" onClick={() => router.push("/")} className="rounded-full border border-zinc-300 px-5 py-2 hover:bg-zinc-100">Cancel</button>
        </div>
      </form>
    </div>
  );
}
