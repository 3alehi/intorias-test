// lib/wpApi.ts

type WPTerm = {
  id?: number; // اگر مطمئن هستی همیشه هست، حذف ? کنید
  name: string;
};

type WPPost = {
  id: number;
  title: { rendered: string };
  excerpt: { rendered: string };
  date: string;
  content: { rendered?: string };
  _embedded?: {
    "wp:featuredmedia"?: [
      {
        media_details?: {
          sizes?: {
            [key: string]: { source_url: string };
          };
        };
      }
    ];
    "wp:term"?: [[WPTerm]];  // اصلاح شده: آرایه‌ی دوبعدی از WPTerm
  };
};

type WPTag = {
  id: number;
  name: string;
};

export type Post = {
  id: number;
  title: string;
  excerpt: string;
  thumbnail: string | null;
  categoryName: string | null;
  date: string;
};

export type PostWithImages = {
  id: number;
  thumbnailsInContent: string[];
  categoryName: string | null;
  categoryId: number | null;
  date: string;
  title: string;
};

function extractImageUrlsFromHTML(html: string): string[] {
  const regex = /<img[^>]+src="([^">]+)"/g;
  const urls: string[] = [];
  let match, count = 0;

  while ((match = regex.exec(html)) !== null && count < 3) {
    // حذف ابعاد -100x100 از نام فایل تصاویر
    const cleanedUrl = match[1].replace(/-\d+x\d+(?=\.(jpg|png|webp))/i, "");
    urls.push(cleanedUrl);
    count++;
  }

  return urls;
}

const fetchWithTimeout = async (url: string, timeout = 5000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 1800 },
      headers: { "Cache-Control": "public, max-age=1800" },
    });
    clearTimeout(timeoutId);
    return response;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
};

export async function getStickyPosts(): Promise<Post[]> {
  return getPostsWithExtras(
    "https://sooremehr.ir/wp-json/wp/v2/posts?sticky=true&categories_exclude=1&per_page=4&_embed"
  );
}

export async function getLatestPosts(): Promise<Post[]> {
  return getPostsWithExtras(
    "https://sooremehr.ir/wp-json/wp/v2/posts?per_page=3&orderby=date&order=desc&_embed"
  );
}

export async function getPostsWithCategory(): Promise<Post[]> {
  const url = "https://sooremehr.ir/wp-json/wp/v2/posts?per_page=8&_embed";
  const res = await fetchWithTimeout(url);
  const posts: WPPost[] = await res.json();

  return posts
    .filter((post) => {
      const categories = post._embedded?.["wp:term"]?.[0] || [];
      // حذف دسته‌بندی نشده
      return !categories.some((cat) => cat.name === "دسته‌بندی نشده");
    })
    .map((post) => {
      const media = post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes;
      const thumbnail =
        media?.medium_large?.source_url ||
        media?.large?.source_url ||
        media?.full?.source_url ||
        media?.thumbnail?.source_url ||
        null;
      const categoryName = post._embedded?.["wp:term"]?.[0]?.[0]?.name || null;

      return {
        id: post.id,
        title: post.title.rendered,
        excerpt: post.excerpt.rendered,
        thumbnail,
        categoryName,
        date: post.date,
      };
    });
}

export async function getTags(): Promise<WPTag[]> {
  const res = await fetchWithTimeout("https://sooremehr.ir/wp-json/soore/v1/popular-tags");
  const tags: WPTag[] = await res.json();
  return tags.slice(0, 10);
}

export async function getPostsWithImages(): Promise<PostWithImages[]> {
  const url =
    "https://sooremehr.ir/wp-json/wp/v2/posts?categories=6120,6056&per_page=2&_embed";
  const res = await fetchWithTimeout(url);
  const posts: WPPost[] = await res.json();

  return posts.map((post) => {
    const category = post._embedded?.["wp:term"]?.[0]?.[0];
    const categoryName = category?.name || null;
    const categoryId = category?.id || null;

    return {
      id: post.id,
      thumbnailsInContent: extractImageUrlsFromHTML(post.content?.rendered || ""),
      categoryName,
      categoryId,
      date: post.date,
      title: post.title.rendered,
    };
  });
}

async function getPostsWithExtras(url: string): Promise<Post[]> {
  const res = await fetchWithTimeout(url);
  const posts: WPPost[] = await res.json();

  return posts.map((post) => {
    const media = post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes;
    const thumbnail =
      media?.medium_large?.source_url ||
      media?.large?.source_url ||
      media?.full?.source_url ||
      media?.thumbnail?.source_url ||
      null;
    const categoryName = post._embedded?.["wp:term"]?.[0]?.[0]?.name || null;

    return {
      id: post.id,
      title: post.title.rendered,
      excerpt: post.excerpt.rendered,
      thumbnail,
      categoryName,
      date: post.date,
    };
  });
}
