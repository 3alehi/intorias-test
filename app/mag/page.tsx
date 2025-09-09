// app/mag/page.tsx
import React from "react";
import BoxMag from "@/components/Mag/BoxMag";
import ClientTag from "@/components/Mag/ClientTag";
import ClientBlog from "@/components/Mag/ClientBlog";
import { convertToJalali } from "@/utils/helper/convetDataToTime";
import Link from "next/link";
import Explore from "@/components/Mag/Explore";

export const revalidate = 3600;

type Post = {
  id: number;
  title: string;
  excerpt: string;
  thumbnail: string | null;
  categoryName: string | null;
  categoryId: number | null; // از string به number تغییر دادم
  date: string;
};

type WPPost = {
  id: number;
  title: { rendered: string };
  excerpt: { rendered: string };
  date: string;
  content: { rendered?: string };
  categories?: number[]; // اضافه کردن این خط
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
    "wp:term"?: [[{ name: string }]];
  };
};

type WPTag = {
  id: number;
  name: string;
};

function extractImageUrlsFromHTML(html: string): string[] {
  if (!html) return [];
  const regex = /<img[^>]+src="([^">]+)"/g;
  const urls: string[] = [];
  let match;
  let count = 0;
  while ((match = regex.exec(html)) !== null && count < 3) {
    const cleanedUrl = match[1].replace(/-\d+x\d+(?=\.(jpg|png|webp))/i, "");
    urls.push(cleanedUrl);
    count++;
  }
  return urls;
}

interface PostWithImages {
  id: number;
  thumbnailsInContent: string[];
  categoryName: string | null;
  categoryId: number | null;
  date: string;
  title: string;
}

const fetchWithTimeout = async (url: string, timeout = 5000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 1800 },
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
};

const getPostsWithExtras = async (url: string): Promise<Post[]> => {
  try {
    const res = await fetchWithTimeout(url);
    if (!res.ok) throw new Error("Failed to fetch posts");
    const posts: WPPost[] = await res.json();
    return posts.map((post) => {
      const media =
        post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes;
      const thumbnail =
        media?.medium_large?.source_url ||
        media?.large?.source_url ||
        media?.full?.source_url ||
        media?.thumbnail?.source_url ||
        null;
      const categoryName = post._embedded?.["wp:term"]?.[0]?.[0]?.name || null;
      const categoryId = post.categories?.[0] || null; // استخراج categoryId از آرایه categories

      return {
        id: post.id,
        title: post.title.rendered,
        excerpt: post.excerpt.rendered,
        thumbnail,
        categoryName,
        categoryId, // اضافه کردن به خروجی
        date: post.date,
      };
    });
  } catch (err) {
    console.error("Error in getPostsWithExtras", err);
    return [];
  }
};

const getStickyPosts = () =>
  getPostsWithExtras(
    "https://sooremehr.ir/wp-json/wp/v2/posts?sticky=true&categories_exclude=1&per_page=4&_embed"
  );

const getLatestPosts = () =>
  getPostsWithExtras(
    "https://sooremehr.ir/wp-json/wp/v2/posts?per_page=3&orderby=date&order=desc&_embed"
  );

const getPostsWithCategory = () =>
  getPostsWithExtras(
    "https://sooremehr.ir/wp-json/wp/v2/posts?per_page=8&_embed"
  ).then((posts) =>
    posts.filter(
      (post) => post.categoryName && post.categoryName !== "دسته‌بندی نشده"
    )
  );

const getTags = async () => {
  try {
    const res = await fetchWithTimeout(
      "https://sooremehr.ir/wp-json/soore/v1/popular-tags"
    );
    if (!res.ok) throw new Error("Failed to fetch tags");
    const tags: WPTag[] = await res.json();
    return tags.slice(0, 10);
  } catch (err) {
    console.error("Error fetching tags", err);
    return [];
  }
};

const getPostsWithImages = async (): Promise<PostWithImages[]> => {
  try {
    const res = await fetchWithTimeout(
      "https://sooremehr.ir/wp-json/wp/v2/posts?categories=6120,6056&per_page=2&_embed"
    );
    if (!res.ok) throw new Error("Failed to fetch image posts");
    const posts: WPPost[] = await res.json();

    return posts.map((post) => {
      const categoryId = post.categories?.[0] || null; // استخراج categoryId از آرایه categories

      return {
        id: post.id,
        thumbnailsInContent: extractImageUrlsFromHTML(
          post.content?.rendered || ""
        ),
        categoryName: post._embedded?.["wp:term"]?.[0]?.[0]?.name || null,
        categoryId,
        date: post.date,
        title: post.title.rendered,
      };
    });
  } catch (err) {
    console.error("Error in getPostsWithImages", err);
    return [];
  }
};

export default async function Page() {
  try {
    const [stickyPosts, latestPosts, tags, postsWithCategory, postsWithImages] =
      await Promise.all([
        getStickyPosts(),
        getLatestPosts(),
        getTags(),
        getPostsWithCategory(),
        getPostsWithImages(),
      ]);

    const [firstPost, ...restPosts] = stickyPosts;
    const lastPost = latestPosts[0];

    return (
      <div className="mb-[144px] max-md:mb-[86px]">
        <div className="container mx-auto max-md:px-4">
          {stickyPosts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-7 max-md:mt-0">
              {firstPost && (
                <div className="md:col-span-2 max-md:-mx-4 h-[400px] md:h-[600px] max-md:h-[314px]">
                  <BoxMag post={firstPost} rounded={false} />
                </div>
              )}
              {restPosts.length > 0 && (
                <div className="md:col-span-2 grid md:grid-rows-2 gap-4">
                  {restPosts[0] && (
                    <BoxMag post={restPosts[0]} show={false} one={true} />
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    {restPosts.slice(1).map((post) => (
                      <BoxMag key={post.id} post={post} show={false} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {tags.length > 0 && <ClientTag tags={tags} />}
          {latestPosts.length > 0 && <ClientBlog latestPosts={latestPosts} />}
        </div>

        {postsWithImages.length > 0 && (
          <section className="w-full my-20 bg-[#202125] py-19 max-md:py-11">
            <div className="container mx-auto">
              <Explore postsWithImages={postsWithImages} />
            </div>
          </section>
        )}

        <div className="container max-md:px-4">
          {lastPost && (
            <Link
              href={`/mag/${lastPost.id}/${lastPost.title}`}
              className="w-full max-md:mt-5 mt-20  h-[274px] max-md:h-[185px] rounded-3xl relative flex items-center p-6 text-white max-md:flex-col max-md:justify-end"
              style={{
                backgroundImage: `url(${lastPost.thumbnail})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="absolute inset-0 bg-black/50 rounded-3xl"></div>
              <div className="relative z-10 max-w-2xl max-md:w-full max-md:mb-4 max-md:text-center">
                <h2
                  className="text-3xl font-bold mb-2 max-md:text-xl"
                  dangerouslySetInnerHTML={{ __html: lastPost.title }}
                />

                <p
                  className="text-lg max-md:hidden"
                  dangerouslySetInnerHTML={{ __html: lastPost.excerpt }}
                />
              </div>
            </Link>
          )}

          {postsWithCategory.length > 0 && (
            <div className="grid grid-cols-2 gap-x-[238px] mt-14 max-md:grid-cols-1 max-lg:gap-6">
              {postsWithCategory.slice(0, 4).map((post) => (
                <Link
                  href={`/mag/${post.id}/${post.title}`}
                  key={post.id}
                  className="flex items-center gap-5 mb-6"
                >
                  <div className="w-[195px] h-[135px] max-md:w-[160px] max-md:h-[90px] rounded-lg overflow-hidden flex-shrink-0">
                    {post.thumbnail ? (
                      <img
                        src={post.thumbnail}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center rounded-lg">
                        تصویر موجود نیست
                      </div>
                    )}
                  </div>
                  <div>
                    {post.categoryName && (
                      <Link
                        href={`/mag/category/${post.categoryId}/${post.categoryName}`}
                        className="font-light py-1 px-4 max-md:py-0 max-md:px-2 mb-3 rounded-full text-sm text-customGray bg-customOrange w-fit"
                      >
                        {post.categoryName}
                      </Link>
                    )}
                    <h3
                      className="text-xl font-bold text-customGray line-clamp-2 max-md:text-xs"
                      dangerouslySetInnerHTML={{ __html: post.title }}
                    />
                    <p className="text-customGray mt-1 max-md:text-[10px]">
                      {convertToJalali(post.date)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  } catch (err) {
    console.error("Error loading page:", err);
    return (
      <div className="container mx-auto max-md:px-4 py-10">
        <p className="text-center text-red-500">خطا در بارگذاری صفحه.</p>
      </div>
    );
  }
}
