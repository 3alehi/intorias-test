export type WPPost = {
  id: number;
  title: { rendered: string };
  content: { rendered: string };
  date: string;
  _embedded?: {
    "wp:featuredmedia"?: [{ media_details?: { sizes?: Record<string, { source_url: string }> } }];
    "wp:term"?: Array<Array<{ id: number; name: string; taxonomy: string }>>;
  };
};

export async function fetchPost(id: string): Promise<WPPost | null> {
  try {
    const res = await fetch(`https://sooremehr.ir/wp-json/wp/v2/posts/${id}?_embed`, {
      next: { revalidate: 7 * 24 * 3600 },
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function fetchRelatedPosts(post: WPPost): Promise<WPPost[]> {
  const categories =
    post._embedded?.["wp:term"]
      ?.flat()
      .filter((t) => t.taxonomy === "category")
      .map((t) => t.id) ?? [];

  if (!categories.length) return [];

  try {
    const res = await fetch(
      `https://sooremehr.ir/wp-json/wp/v2/posts?categories=${categories.join(",")}&per_page=5&exclude=${post.id}&_embed`,
      { next: { revalidate: 7 * 24 * 3600 } }
    );
    return res.ok ? await res.json() : [];
  } catch {
    return [];
  }
}
