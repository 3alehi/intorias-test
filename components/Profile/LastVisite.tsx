"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import Delete from "../icons/Delete";
import Image from "next/image";
import Link from "next/link";
import ReBack from "../icons/ReBack";

interface LastSeenProps {
  item: ItemForBuy;
  onDelete?: (id: number | string) => void;
  loading?: boolean;
}

const getImageUrl = (item: ItemForBuy): string => {
  const frontImage = item.media_files.find(
    (file) => file.collection_name === "book_front_image"
  );
  if (frontImage?.conversion_links?.large_thumbnail_260_260) {
    return frontImage.conversion_links.large_thumbnail_260_260;
  }

  const mainImage = item.media_files.find(
    (file) => file.collection_name === "normal_product_main_image"
  );
  if (mainImage?.conversion_links?.large_thumbnail_260_260) {
    return mainImage.conversion_links.large_thumbnail_260_260;
  }

  return "/box-open.png";
};

const LastVisite: React.FC<LastSeenProps> = ({ item, onDelete, loading }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (showDeleteConfirm) {
      const timeoutId = setTimeout(() => {
        setIsDeleting(true);
        onDelete?.(item.id);
        setShowDeleteConfirm(false);
      }, 7000);

      return () => clearTimeout(timeoutId);
    }
  }, [showDeleteConfirm, item.id, onDelete]);

  const handleDeleteClick = () => setShowDeleteConfirm(true);
  const handleCancelDelete = () => setShowDeleteConfirm(false);

  return (
    <div
      className={`w-full border px-4 py-4 bg-lightBlueGray rounded-md ${
        isDeleting ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      {!showDeleteConfirm ? (
        <div className="flex">
          {/* تصویر */}
          <Link href={`/product/${item.id}`}>
            <Image
              className="w-36 h-48 max-md:h-[113px] max-md:w-[113px] object-contain"
              alt={item.title}
              src={getImageUrl(item)}
              width={163}
              height={57}
              unoptimized
              loading="lazy"
            />
          </Link>

          <div className="w-full flex justify-between">
            <div className="flex justify-between w-full">
              {/* متن */}
              <Link
                href={`/product/${item.id}`}
                className="mr-10 flex flex-col"
              >
                <p className="text-customGray text-xl max-md:text-sm line-clamp-2 font-bold">
                  {item.title}
                </p>
                <p className="text-dark-gray font-light mt-3 max-md:mt-1">
                  {item.structure_title}
                </p>
                <p className="text-dark-gray font-light mt-3 max-md:mt-1">
                  انتشارات مهرک
                </p>
                <p className="text-customRed font-medium mt-3 text-sm max-md:mt-1 invisible">
                  25 تومان تخفیف
                </p>
                <p className="text-dark-gray text-lg max-md:text-sm font-medium">
                  {item.price_formatted}
                </p>
              </Link>

              {/* دکمه‌ها (دسکتاپ) */}
              <div className="mt-14 ml-5 flex gap-4 max-md:mt-2 max-md:hidden">
                <Button
                  className="py-1 px-4 border bg-white text-CloudGray hover:bg-CloudGray hover:text-white disabled:opacity-50"
                  onClick={handleDeleteClick}
                  disabled={loading || isDeleting}
                >
                  <Delete /> حذف
                </Button>
                <Link href={`/product/${item.id}`} className="w-full">
          <Button className="w-full border border-customRed bg-white  hover:bg-red-600 text-customRed hover:text-white">مشاهده</Button>
          </Link>              </div>
            </div>
          </div>
        </div>
      ) : (
        // حالت تایید حذف
        <div className="w-full flex justify-center flex-col items-center h-[225px] relative">
          <Image
            width={40}
            height={40}
            src={getImageUrl(item)}
            className="w-10 h-10 object-fill"
            alt={item.title}
          />
          <p className="text-customGray font-bold mt-2">
            محصول مورد نظر شما حذف شد
          </p>
          <p
            className="flex mt-2 items-center cursor-pointer"
            onClick={handleCancelDelete}
          >
            <ReBack />
            <span className="mr-3 font-light text-customGray">
              بازگرداندن محصول
            </span>
          </p>
          <div className="absolute bottom-0 right-0 w-full h-2  bg-[#FFE1B5] rounded-full overflow-hidden">
            <div
              className={`h-full bg-gray-300 ${
                showDeleteConfirm ? "animate-progress" : ""
              }`}
              dir="ltr"
              style={{ width: showDeleteConfirm ? "100%" : "0%" }}
            ></div>
          </div>
        </div>
      )}

      {/* دکمه‌ها (موبایل) */}
      {!showDeleteConfirm && (
        <div className="mt-14 ml-5 hidden gap-4 max-md:mt-2 max-md:flex w-full">
          <Button
            className="py-1 font-normal max-md:w-full px-4 border bg-white text-CloudGray hover:bg-CloudGray hover:text-white disabled:opacity-50"
            onClick={handleDeleteClick}
            disabled={loading || isDeleting}
          >
            <Delete /> حذف
          </Button>
          <Link href={`/product/${item.id}`} className="w-full">
          <Button className="w-full border border-customRed bg-white  hover:bg-red-600 text-customRed hover:text-white">مشاهده</Button>
          </Link>
        </div>
      )}

      <style jsx>{`
        @keyframes progress {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
        .animate-progress {
          animation: progress 7s linear forwards;
        }
      `}</style>
    </div>
  );
};

export default LastVisite;
