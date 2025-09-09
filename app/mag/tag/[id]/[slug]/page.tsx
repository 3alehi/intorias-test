"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import LastMag from "@/components/Mag/LastMag";
import Pagination from "@/components/Pagination";

type Post = {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  thumbnail: string | null;
  categoryName: string | null;
  date: string;
  thumbnailsInContent?: string[];
};
interface PageProps {
  params: Promise<{ id: string; slug: string }>;
}
type WPPost = {
  id: number;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  date: string;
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

async function fetchPostsByTag(
  tagId: number,
  page: number,
): Promise<{ posts: Post[]; totalPages: number }> {
  const url = `https://sooremehr.ir/wp-json/wp/v2/posts?tags=${tagId}&per_page=${12}&page=${page}&_embed`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch tag posts");

  const totalPages = Number(res.headers.get("X-WP-TotalPages") || 1);
  const postsData: WPPost[] = await res.json();

  function extractImageUrlsFromHTML(html: string): string[] {
    const regex = /<img[^>]+src="([^">]+)"/g;
    const urls: string[] = [];
    let match;

    while ((match = regex.exec(html)) !== null) {
      let url = match[1].replace(/-\d+x\d+(?=\.(jpg|png|webp))/i, "");
      if (!url.startsWith("http")) {
        url = `https://sooremehr.ir${url}`;
      }
      urls.push(url);
    }

    return urls;
  }

  const posts = postsData.map((post) => {
    const media = post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes;
    const categoryName = post._embedded?.["wp:term"]?.[0]?.[0]?.name || null;

    const thumbnail =
      media?.full?.source_url ||
      media?.woocommerce_single?.source_url ||
      media?.large?.source_url ||
      media?.medium_large?.source_url ||
      media?.thumbnail?.source_url ||
      null;

    return {
      id: post.id,
      title: post.title.rendered,
      excerpt: post.excerpt.rendered,
      content: post.content.rendered,
      thumbnail,
      categoryName,
      date: post.date,
      thumbnailsInContent: extractImageUrlsFromHTML(post.content.rendered),
    };
  });

  return { posts, totalPages };
}

function PageContent({ tagId }: { tagId: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const queryPage = searchParams.get("page");
  const initialPage = queryPage ? Math.max(1, Number(queryPage)) : 1;

  const [posts, setPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    async function loadPosts() {
      try {
        const { posts, totalPages } = await fetchPostsByTag(
          Number(tagId),
          currentPage,
          
        );
        setPosts(posts);
        setTotalPages(totalPages);
      } catch (error) {
        console.error(error);
      }
    }
    loadPosts();
  }, [tagId, currentPage]);
  const pathname = usePathname();


  const parts = pathname.split("/"); 
  const TAgName = decodeURIComponent(parts[4] || "دسته‌بندی"); 
  useEffect(() => {
    router.push(`?page=${currentPage}`, { scroll: false });
  }, [currentPage, router]);

  return (
    <div className="container mx-auto max-md:px-4 py-10 mb-10">
      <h1 className="text-2xl font-bold mb-6 text-customGray w-full flex justify-center max-md:text-base">
{TAgName}      </h1>

      <div className="grid max-md:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mb-20">
        {posts.length === 0
          ? Array.from({ length: 9 }).map((_, index) => (
              <div className="animate-pulse space-y-4" key={index}>
                <div className="bg-gray-300 rounded-lg h-48 w-full" />
                <div className="h-4 bg-gray-300 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))
          : posts.map((post) => <LastMag key={post.id} post={post} />)}
      </div>

      <Pagination
        totalPages={totalPages}
        currentPage2={currentPage}
        setPage={setCurrentPage}
      />
    </div>
  );
}

export default async function Page({ params }:PageProps) {
    const { id } = await params;

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PageContent tagId={id} />
    </Suspense>
  );
}