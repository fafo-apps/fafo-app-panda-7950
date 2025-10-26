async function getPosts() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ""}/api/posts`, {
    // Ensure fresh data in dev; can be cached later
    next: { revalidate: 0 },
  });
  if (!res.ok) return { data: [] };
  return res.json();
}

export default async function Home() {
  const { data: posts } = await getPosts();

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold">Your Spain Trip</h1>
        <p className="text-zinc-600">Save memories from cities, beaches, and cafes across Spain.</p>
      </section>

      {(!posts || posts.length === 0) && (
        <div className="rounded-lg border border-dashed border-zinc-300 p-6 text-zinc-600">
          No posts yet. Click "New Post" above to add your first story.
        </div>
      )}

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {posts?.map((p: any) => (
          <li key={p.slug} className="overflow-hidden rounded-xl border border-zinc-200 bg-white hover:shadow-md transition-shadow">
            <a href={`/p/${p.slug}`} className="block">
              {p.cover_image_url ? (
                <img
                  src={p.cover_image_url}
                  alt={p.title}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="h-44 w-full bg-gradient-to-br from-zinc-100 to-zinc-200" />
              )}
              <div className="p-4 space-y-1">
                <h2 className="text-lg font-semibold line-clamp-2">{p.title}</h2>
                <p className="text-sm text-zinc-600 line-clamp-2">{p.excerpt}</p>
                <div className="text-xs text-zinc-500 mt-1">
                  {p.location || "Spain"}
                  {p.visited_at ? ` • ${new Date(p.visited_at).toLocaleDateString()}` : ""}
                </div>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
