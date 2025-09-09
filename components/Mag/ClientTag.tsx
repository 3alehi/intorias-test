"use client";

import React from "react";
import Tag from "@/components/Mag/Tag";
import ArrowLeftt from "@/components/icons/ArrowLeftt";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

export default function ClientTag({ tags }: { tags: { id: number; name: string }[] }) {

  return (
    <div className="w-full relative max-md:mt-7 mt-16">
      <div className="flex flex-col md:flex-row items-center md:gap-4 py-2">
        <span className="shrink-0 max-md:text-sm whitespace-nowrap text-xl max-md:w-full md:text-2xl font-bold text-customGray mb-2 md:mb-0">
          موضوعات داغ:
        </span>

        <div className="relative flex items-center w-full max-w-full overflow-hidden max-md:-mx-4">
    

          <Swiper
            modules={[Navigation]}
            spaceBetween={12}
            slidesPerView="auto"
            direction="horizontal"
            navigation={{
             nextEl: ".swiper-button-next-custom",
            }}
            breakpoints={{
              640: {
                spaceBetween: 12,
                slidesPerView: "auto",
              },
              768: {
                spaceBetween: 16,
                slidesPerView: "auto",
              },
              1024: {
                spaceBetween: 16,
                slidesPerView: "auto",
              },
            }}
            className="w-full max-w-full pl-12 md:pl-16"
            dir="rtl"
          >
            {tags.map((tag) => (
              <SwiperSlide key={tag.id} className="!w-auto">
                <Tag tag={tag} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
              <button
            className="swiper-button-next-custom  absolute left-0 md:left-2 top-1/2 -translate-y-1/2 bg-white shadow border rounded-2xl py-1 px-3 md:py-1 md:px-4 hover:bg-gray-100 transition z-30 hidden md:block"
            aria-label="اسکرول به چپ"
          >
            <ArrowLeftt />
          </button>
      </div>
    </div>
  );
}