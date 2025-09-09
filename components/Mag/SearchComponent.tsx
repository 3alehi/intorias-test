"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import LastMag from "@/components/Mag/LastMag";
import Pagination from "@/components/Pagination";
import SearchNoyFound from "../icons/SearchNoyFound";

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

export default function SearchComponent () {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  const pageParam = parseInt(searchParams.get("page") || "1", 10);

  const [posts, setPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(pageParam);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchPostsBySearch(query: string, page: number) {
      const url = `https://sooremehr.ir/wp-json/wp/v2/posts?search=${encodeURIComponent(
        query
      )}&per_page=12&page=${page}&_embed`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("خطا در جستجو");

      const totalPages = Number(res.headers.get("X-WP-TotalPages") || 1);
      const postsData: WPPost[] = await res.json();

      const extractImageUrlsFromHTML = (html: string): string[] => {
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
      };

      const posts: Post[] = postsData.map((post) => {
        const media = post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes;
        const categoryName = post._embedded?.["wp:term"]?.[0]?.[0]?.name || null;

        const thumbnail =
          media?.full?.source_url ||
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

    async function loadData() {
      if (!query) {
        setPosts([]);
        setTotalPages(1);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const { posts, totalPages } = await fetchPostsBySearch(query, currentPage);
        setPosts(posts);
        setTotalPages(totalPages);
      } catch (error) {
        console.error("خطا در بارگیری نتایج:", error);
        setPosts([]);
        setTotalPages(1);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [query, currentPage]);

  useEffect(() => {
    router.push(`/mag/search?q=${encodeURIComponent(query)}&page=${currentPage}`, { scroll: false });
  }, [currentPage]);

  return (
    <div className="container mx-auto py-10 px-4 mb-20">
      <h1 className="text-2xl font-bold text-customGray text-center mb-8">
        نتایج جستجو برای: <span className="text-customOrange">{query}</span>
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-20">
        {isLoading ? (
          Array.from({ length: 9 }).map((_, index) => (
            <div className="animate-pulse space-y-4" key={index}>
              <div className="bg-gray-300 rounded-lg h-48 w-full" />
              <div className="h-4 bg-gray-300 rounded w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          ))
        ) : posts.length === 0 ? (
   <div className="col-span-full py-12 flex flex-col items-center justify-center text-white text-xl mt-10 bg-lightGrayBlue px-4 sm:px-6 lg:px-0">
  <SearchNoyFound />

  <p className="text-customGray text-3xl sm:text-4xl font-bold mt-4 text-center">
    جستجو نتیجه‌ای در بر نداشت!
  </p>

  <div className="w-full max-w-[608px] bg-white mt-6 rounded-2xl px-8 sm:px-12 py-5 text-black">
    <p className="text-customOrange text-xl font-medium">
      برای جستجوی بهتر:
    </p>

    <ul className="mt-6 font-medium text-customGray space-y-4">
      <li className="flex items-center gap-3">
        <span className="w-4 h-4 rounded-full bg-customOrange inline-block flex-shrink-0"></span>
        املای عبارت جستجو شده را بررسی کنید
      </li>

      <li className="flex items-center gap-3">
        <span className="w-4 h-4 rounded-full bg-customOrange inline-block flex-shrink-0"></span>
        یا عبارتی که جستجو کردید را تغییر دهید
      </li>
    </ul>
  </div>
</div>

        ) : (
          posts.map((post) => <LastMag key={post.id} post={post} />)
        )}
      </div>

      {posts.length > 0 && (
        <Pagination
          totalPages={totalPages}
          currentPage2={currentPage}
          setPage={setCurrentPage}
        />
      )}
    </div>
  );
}
