"use client";

import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper/types";

import "swiper/css";
import "swiper/css/navigation";
import LastMag from "./LastMag";
import ArrowRight from "@/components/icons/ArrowRight";
import ArrowLeftt from "@/components/icons/ArrowLeftt";
import Link from "next/link";
import getKey from "@/utils/helper/getKey";
import { useSettings } from "@/context/SettingsContext";

type ClientBlogProps = {
  latestPosts: Array<{
    id: number;
    title: string;
    excerpt: string;
    thumbnail: string | null;
    categoryName: string | null;
    date: string;
  }>;
    homePage?:boolean;

};

export default function ClientBlog({ latestPosts , homePage }: ClientBlogProps) {
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

   const {settings} = useSettings()
    if (!settings || !settings.data || !Array.isArray(settings.data)) {
    return null; 
  }
  const title = getKey(settings.data, "title");

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between mb-3 ">
        <p className={`text-customGray text-2xl font-bold max-md:text-sm flex items-center max-sm:text-[9px]  ${!homePage && 'max-md:justify-between max-md:w-full'}`}>
          جدیدترین مقالات{" "}
       {!homePage &&   <Link
            href={"/mag/new-blog"}
            className="mr-6 font-extralight flex text-customRed items-center"
          >
            مشاهده همه{" "}
            <svg
              className="mr-2"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1.25 0.5H11.75C12.125 0.5 12.5 0.875 12.5 1.25C12.5 1.67188 12.125 2 11.75 2H3.03125L15.2656 14.2344C15.5469 14.5156 15.5469 15.0312 15.2656 15.3125C14.9844 15.5938 14.4688 15.5938 14.1875 15.3125L2 3.07812V11.75C2 12.1719 1.625 12.5 1.25 12.5C0.828125 12.5 0.5 12.1719 0.5 11.75V1.25C0.5 0.875 0.828125 0.5 1.25 0.5Z"
                fill="#E3272F"
              />
            </svg>
          </Link>}
        </p>
    {!homePage ?
        <div className="flex items-center gap-3 max-md:hidden">
          <button
            ref={prevRef}
            disabled={isBeginning}
            className={`border py-1 px-4 rounded-2xl transition ${
              isBeginning
                ? "opacity-40 cursor-not-allowed"
                : "hover:bg-gray-100"
            }`}
          >
            <ArrowRight />
          </button>
          <button
            ref={nextRef}
            disabled={isEnd}
            className={`border py-1 px-4 rounded-2xl transition ${
              isEnd ? "opacity-40 cursor-not-allowed" : "hover:bg-gray-100"
            }`}
          >
            <ArrowLeftt />
          </button>
        </div>
        :
        <Link href={"/mag"} className="font-light text-xl text-aquaBlue max-md:text-xs max-sm:text-[9px]">مشاهده {title?.value} مگ</Link>
        
        }
      </div>

      {/* Swiper slider */}
      <div className=" grid-cols-3 xl:grid hidden">
  {latestPosts
    .slice(0, homePage ? 3 : latestPosts.length)
    .map((post) => (
        <LastMag key={post.id} post={post} />
    ))}
      </div>
      <div className="max-md:-mx-4 block xl:hidden ">
     <Swiper
  modules={[Navigation]}
  spaceBetween={16}
  slidesPerView={1} // پیش‌فرض موبایل
  slidesPerGroup={1} // موبایل
  navigation={{
    prevEl: prevRef.current,
    nextEl: nextRef.current,
  }}
  onBeforeInit={(swiper: SwiperType) => {
    if (
      typeof swiper.params.navigation === "object" &&
      swiper.params.navigation !== null
    ) {
      swiper.params.navigation.prevEl = prevRef.current;
      swiper.params.navigation.nextEl = nextRef.current;
    }
  }}
  onSlideChange={(swiper) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  }}
  onAfterInit={(swiper) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  }}
  breakpoints={{
    0: { slidesPerView: 1.03, slidesPerGroup: 1 }, // موبایل
    640: { slidesPerView: 1.6, slidesPerGroup: 1 }, // تبلت
    1024: { slidesPerView: 3, slidesPerGroup: 3 }, // دسکتاپ
  }}
>
  {latestPosts
    .slice(0, homePage ? 3 : latestPosts.length)
    .map((post) => (
      <SwiperSlide key={post.id} className="pb-[60px]">
        <LastMag post={post} />
      </SwiperSlide>
    ))}
</Swiper>

      </div>
    </div>
  );
}
