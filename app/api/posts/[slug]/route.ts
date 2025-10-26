import { NextResponse, NextRequest } from "next/server";
import { pool } from "@/app/utils/pool";

export async function GET(_req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const { rows } = await pool.query(
      `SELECT id, title, slug, content, excerpt, cover_image_url, location, visited_at, created_at, updated_at
       FROM posts WHERE slug = $1 LIMIT 1`,
      [slug]
    );
    if (!rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ data: rows[0] });
  } catch (err: any) {
    console.error("GET /api/posts/[slug] error", err);
    return NextResponse.json({ error: "Failed to load post" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const body = await req.json();
    const fields = ["title", "content", "cover_image_url", "location", "visited_at"] as const;
    const updates: string[] = [];
    const values: any[] = [];

    fields.forEach((f) => {
      if (f in body && body[f] !== undefined) {
        updates.push(`${f} = $${values.length + 1}`);
        values.push(body[f]);
      }
    });

    if (updates.length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    // Always bump updated_at
    updates.push(`updated_at = now()`);

    values.push(slug);

    const { rows } = await pool.query(
      `UPDATE posts SET ${updates.join(", ")} WHERE slug = $${values.length} RETURNING id, title, slug, content, excerpt, cover_image_url, location, visited_at, created_at, updated_at`,
      values
    );

    if (!rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ data: rows[0] });
  } catch (err: any) {
    console.error("PATCH /api/posts/[slug] error", err);
    return NextResponse.json({ error: "Failed to update post" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const { rowCount } = await pool.query(`DELETE FROM posts WHERE slug = $1`, [slug]);
    if (!rowCount) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("DELETE /api/posts/[slug] error", err);
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}
