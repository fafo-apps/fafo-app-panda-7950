import { NextResponse } from "next/server";
import { pool } from "@/app/utils/pool";

export async function GET(_: Request, { params }: { params: { slug: string } }) {
  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, content, excerpt, cover_image_url, location, visited_at, created_at, updated_at
       FROM posts WHERE slug = $1 LIMIT 1`,
      [params.slug]
    );
    if (!rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ data: rows[0] });
  } catch (err: any) {
    console.error("GET /api/posts/[slug] error", err);
    return NextResponse.json({ error: "Failed to load post" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: { slug: string } }) {
  try {
    const body = await req.json();
    const fields = ["title", "content", "cover_image_url", "location", "visited_at"] as const;
    const updates: string[] = [];
    const values: any[] = [];

    fields.forEach((f, idx) => {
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

    values.push(params.slug);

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

export async function DELETE(_: Request, { params }: { params: { slug: string } }) {
  try {
    const { rowCount } = await pool.query(`DELETE FROM posts WHERE slug = $1`, [params.slug]);
    if (!rowCount) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("DELETE /api/posts/[slug] error", err);
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}
