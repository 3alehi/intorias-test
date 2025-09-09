"use client";
import React from "react";
import Gallery from "./Gallery";
import Share from "./Share";
import CopyUrl from "./Copy";
import Link from "next/link";
import { convertToJalali } from "@/utils/helper/convetDataToTime";
import { WPPost } from "@/utils/api/wpSingle";

function extractImages(html: string) {
  const regex = /<img[^>]+src="([^">]+)"/g;
  const urls = [];
  let match;
  while ((match = regex.exec(html))) {
    urls.push(match[1].replace(/-\d+x\d+(?=\.\w{3,4}$)/, ""));
  }
  return urls;
}

function stripImgTags(html: string) {
  return html.replace(/<img[^>]*>/g, "");
}

function readingTime(html: string, wpm = 200) {
  const text = html.replace(/<[^>]+>/g, "");
  return Math.ceil(text.trim().split(/\s+/).length / wpm);
}

export default function PostContent({ post }: { post: WPPost }) {
  const contentImages = extractImages(post.content.rendered);
  const contentClean = stripImgTags(post.content.rendered);
  const tags = post._embedded?.["wp:term"]?.flat().filter((t) => t.taxonomy === "post_tag") ?? [];

  const media = post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes;
  const thumbnail =
    media?.full?.source_url ||
    media?.large?.source_url ||
    media?.medium_large?.source_url ||
    media?.thumbnail?.source_url ||
    "https://via.placeholder.com/414x261?text=No+Image";

  return (
    <main className="md:flex-shrink-0 md:w-[65%] w-full">
      <h1 className="text-3xl max-md:text-base md:text-4xl font-bold text-[#262626] mb-5" dangerouslySetInnerHTML={{ __html: post.title.rendered }} />
      <img src={thumbnail} alt={post.title.rendered} className="w-full h-[300px] md:h-[477px] rounded object-cover" />

      <div className="mt-8 w-full flex justify-between text-customGray text-xs font-normal">
        <span>زمان مطالعه: <strong>{readingTime(post.content.rendered)} دقیقه</strong></span>
        <span className="text-lg">{convertToJalali(post.date)}</span>
      </div>

      <div className="mt-6 text-[#333] text-base md:text-lg font-light leading-7 md:leading-9" dangerouslySetInnerHTML={{ __html: contentClean }} />

      {contentImages.length > 0 && <Gallery images={contentImages} />}

      {tags.length > 0 && (
        <>
          <p className="text-2xl font-bold mt-19 text-[#262626]">برچسب‌ها:</p>
          <div className="flex mt-4 flex-wrap gap-2">
            {tags.map((tag) => (
              <Link key={tag.id} href={`/mag/tag/${tag.id}/${tag.name}`} className="text-customGray px-2 py-1 rounded font-normal">
                {tag.name}
              </Link>
            ))}
          </div>
        </>
      )}

      <div className="w-full flex items-center justify-between mt-5">
        <Share title={post.title.rendered} />
        <CopyUrl />
      </div>
    </main>
  );
}
