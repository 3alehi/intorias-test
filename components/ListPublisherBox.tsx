"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";

interface MediaFile {
  main_link?: string;
}

interface Publisher {
  name: string;
  books_count: number;
  media_files: MediaFile[];
  id: string;
}

interface ListPublisherBoxProps {
  data: {
    data: Publisher[];
  };
}

export default function ListPublisherBox({ data }: ListPublisherBoxProps) {
  const pathname = usePathname();
  const [columns, setColumns] = useState(4); // پیش‌فرض دسکتاپ بزرگ
  const [sliceEnd, setSliceEnd] = useState(4);

  useEffect(() => {
    const updateLayout = () => {
      const w = window.innerWidth;
      if (w >= 1024) { // دسکتاپ بزرگ
        setColumns(4);
        setSliceEnd(4);
      } else if (w >= 720) { // تبلت / لپ‌تاپ کوچک
        setColumns(3);
        setSliceEnd(3);
      } else if (w >= 636) { // موبایل بزرگ
        setColumns(2);
        setSliceEnd(2);
      } else { // موبایل خیلی کوچک
        setColumns(2);
        setSliceEnd(2);
      }
    };

    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  return (
    <div
      className="grid gap-x-4 gap-y-10 max-md:px-4"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {data.data.slice(5, 5 + sliceEnd).map((item, index) => (
        <div
          key={index}
          className="w-full h-full bg-light-gray rounded-2xl border border-lightGrayBlue relative flex justify-center"
        >
          {/* دایره تصویر */}
          <Link
            href={`/${
              pathname.includes("publishers/list") ? "publisher" : "creator"
            }/${item.id}`}
            className="w-[128px] h-[128px] max-md:w-[67px] max-md:h-[67px] rounded-full bg-red-50 absolute border-8 max-md:border-4 border-[#F2F3F5] 
            top-0 -translate-y-1/2 left-1/2 -translate-x-1/2"
          >
            <Image
              width={128}
              height={128}
              className="w-full h-full rounded-full object-cover"
              src={item.media_files[0]?.main_link ?? ""}
              alt={item.name}
            />
          </Link>

          {/* متن */}
          <div className="mt-[40%] w-full px-2 max-md:mt-[30%]">
            <p className="w-full flex justify-center text-customGray text-base sm:text-lg font-light max-md:text-[10px] truncate">
              {item.name}
            </p>
            <div className="w-full flex justify-between mt-3 mb-3 max-md:mt-1 text-customGray text-xs sm:text-sm max-md:text-[8px] font-extralight">
              <p>
                {!pathname.includes("/publishers/list") &&
                  (item.books_count === 0 ? "" : `${item.books_count} اثر`)}
              </p>
              <Link
                href={`/${
                  pathname.includes("publishers/list") ? "publisher" : "creator"
                }/${item.id}`}
                className="cursor-pointer max-md:text-[8px]"
              >
                مشاهده
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
