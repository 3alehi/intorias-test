'use client'
import { convertToJalali } from "@/utils/helper/convetDataToTime";
import Link from "next/link";
import { useState } from "react";

type LastMagProps = {
  post: {
    id: number;
    title: string;
    excerpt: string;
    thumbnail: string | null;
    categoryName: string | null;
    date: string;
  };
};

export default function LastMag({ post }: LastMagProps) {
  const fallbackImage = "/Frame 7324.svg"; // مسیر تصویر پیش‌فرض در public
  const [imgSrc, setImgSrc] = useState(post.thumbnail || fallbackImage);

  return (
    <Link
      href={`/mag/${post.id}/${post.title}`}
      className="p-4 max-md:px-0 rounded-md block"
    >
      <div className="relative w-full aspect-[16/10] max-md:aspect-[16/9] overflow-visible">
        <img
          src={imgSrc}
          alt={post.title}
          className={`w-full h-full rounded-2xl ${
            imgSrc === fallbackImage ? "object-contain" : "object-cover"
          }`}
          onError={() => setImgSrc(fallbackImage)}
        />

        <div className="absolute bottom-[-50px] left-0 right-0 px-4">
          <div className="bg-white text-black p-3 rounded shadow-md">
            <h3 className="text-customGray font-light max-md:text-xs h-[30px]">
              {post.title}
            </h3>
            <p className="text-sm font-extralight max-md:text-[9px] w-full flex justify-end mt-4">
              {convertToJalali(post.date)}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
