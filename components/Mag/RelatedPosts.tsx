"use client";
import React from "react";
import Link from "next/link";
import { WPPost } from "@/utils/api/wpSingle";

export default function RelatedPosts({ posts }: { posts: WPPost[] }) {
  if (posts.length === 0) return <p>مطالب مرتبطی یافت نشد.</p>;

  return (
    <aside className="md:flex-1 w-full mt-8 md:mt-0">
      <h2 className="text-2xl text-customGray font-bold mb-4">مطالب مرتبط</h2>
      <div className="flex flex-col gap-4">
        {posts.map((post) => {
          const media = post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes;
          const thumb =
            media?.medium_large?.source_url ||
            media?.thumbnail?.source_url ||
            "https://via.placeholder.com/414x261?text=No+Image";

          return (
            <Link
              key={post.id}
              href={`/mag/${post.id}/${encodeURIComponent(post.title.rendered)}`}
              className="flex gap-3 p-2 border rounded hover:shadow"
            >
              <img src={thumb} alt={post.title.rendered} className="w-16 h-12 md:w-20 md:h-14 object-cover rounded flex-shrink-0" />
              <div className="flex flex-col justify-between flex-1 h-14 text-customGray">
                <h3 className="text-sm font-medium" dangerouslySetInnerHTML={{ __html: post.title.rendered }} />
              </div>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
