"use client";
import React, { useState, useRef } from "react";
import { clearProducts, getProducts } from "@/utils/helper/LastSeen";
import BoxProduct from "./BoxProduct";
import ArrowRight from "./icons/ArrowRight";
import ArrowLeftt from "./icons/ArrowLeftt";
import { Swiper, SwiperSlide, SwiperRef } from "swiper/react";
import "swiper/css";
import { usePathname } from "next/navigation";

export default function LastSeen() {
  const [lastSeen, setLastSeen] = useState(getProducts());
  const swiperRef = useRef<SwiperRef>(null); // نوع صحیح برای SwiperRef
  const pathname = usePathname();

  const scrollPrev = () => {
    swiperRef.current?.swiper.slidePrev(); // دسترسی به instance واقعی Swiper
  };

  const scrollNext = () => {
    swiperRef.current?.swiper.slideNext();
  };

  return (
    <div className="w-full">
      {lastSeen.length > 0 && (
        <div className="mb-44 max-md:mb-20">
          <div className="flex items-center justify-between">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center max-md:justify-between max-md:w-fit">
                <p className="ml-7 font-bold text-2xl text-customGray max-md:text-base max-md:font-black max-md:ml-1">
                  بازدیدهای قبلی
                </p>
                <span
                  onClick={() => {
                    setLastSeen([]);
                    clearProducts();
                  }}
                  className="text-customRed font-extralight cursor-pointer"
                >
                  پاک کردن
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <p
                className="py-1 px-4 border border-lightGrayBlue rounded-2xl cursor-pointer"
                onClick={scrollPrev}
              >
                <ArrowRight />
              </p>
              <p
                className="py-1 px-4 border border-lightGrayBlue rounded-2xl cursor-pointer"
                onClick={scrollNext}
              >
                <ArrowLeftt />
              </p>
            </div>
          </div>

          <div className="mt-5">
            <Swiper
              ref={swiperRef}
              slidesPerView="auto"
              breakpoints={{
                0: { slidesPerView: 2.5 },
                768: { slidesPerView: 4.5 },
                1024: { slidesPerView: 4 },
              }}
              className="hide-scrollbar"
            >
              {lastSeen.map((item) => (
                <SwiperSlide
                  key={item.id}
                  className={`flex-none w-[250px] ${
                    pathname.includes("/special")
                      ? "max-md:w-[123px]"
                      : "max-md:w-[133px]"
                  }`}
                >
                  <BoxProduct
                  key={item.id}
                    id={item.id}
                    src={item.media_files}
                    title={item.title}
                    main_price_formatted={item.main_price_formatted}
                    price_formatted={item.price_formatted}
                    price={item.price}
                    main_price={item.main_price}
                    page={1}
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      )}
    </div>
  );
}
