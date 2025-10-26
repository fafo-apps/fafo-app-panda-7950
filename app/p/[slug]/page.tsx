import Link from "next/link";

async function getPost(slug: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ""}/api/posts/${slug}`, {
    next: { revalidate: 0 },
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.data;
}

export default async function PostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);

  if (!post) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Post not found</h1>
        <Link className="text-blue-600 hover:underline" href="/">Back to home</Link>
      </div>
    );
  }

  return (
    <article className="prose prose-zinc max-w-none">
      <h1 className="mb-2">{post.title}</h1>
      <p className="text-zinc-500 text-sm mb-6">
        {post.location || "Spain"}
        {post.visited_at ? ` • ${new Date(post.visited_at).toLocaleDateString()}` : ""}
      </p>
      {post.cover_image_url && (
        <img src={post.cover_image_url} alt={post.title} className="w-full rounded-lg border mb-6" />
      )}
      <div className="whitespace-pre-wrap leading-7 text-zinc-800">{post.content}</div>
      <div className="mt-8">
        <Link href="/" className="text-blue-600 hover:underline">← Back to all posts</Link>
      </div>
    </article>
  );
}
