import { NextResponse } from "next/server";
import { pool } from "@/app/utils/pool";

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export async function GET() {
  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, excerpt, cover_image_url, location, visited_at, created_at
       FROM posts
       ORDER BY visited_at DESC NULLS LAST, created_at DESC
       LIMIT 50`
    );
    return NextResponse.json({ data: rows });
  } catch (err: any) {
    console.error("GET /api/posts error", err);
    return NextResponse.json({ error: "Failed to load posts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, content, cover_image_url, location, visited_at } = body || {};

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const baseSlug = slugify(title);
      let finalSlug = baseSlug || `post-${Date.now()}`;

      // Try a few slug variants if conflicts
      for (let i = 0; i < 5; i++) {
        try {
          const excerpt = String(content).slice(0, 180);
          const insert = await client.query(
            `INSERT INTO posts (title, slug, content, excerpt, cover_image_url, location, visited_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, title, slug, excerpt, cover_image_url, location, visited_at, created_at`,
            [title, finalSlug, content, excerpt, cover_image_url || null, location || null, visited_at || null]
          );
          await client.query("COMMIT");
          return NextResponse.json({ data: insert.rows[0] }, { status: 201 });
        } catch (e: any) {
          // Unique violation code
          if (e.code === "23505") {
            finalSlug = `${baseSlug}-${Math.floor(Math.random() * 1000)}`;
            continue;
          }
          await client.query("ROLLBACK");
          throw e;
        }
      }
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Could not create unique slug" }, { status: 409 });
    } finally {
      client.release();
    }
  } catch (err: any) {
    console.error("POST /api/posts error", err);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
