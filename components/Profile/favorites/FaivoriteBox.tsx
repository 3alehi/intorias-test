"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Delete from "@/components/icons/Delete";
import ReBack from "@/components/icons/ReBack";
import { DeleteProduct } from "@/utils/api/deleteLikeProduct";
import QuantityControl from "@/components/QuantityControl";

interface FaivoriteBoxProps {
  item: ItemForBuy;
  refetch: () => void;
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

const FaivoriteBox: React.FC<FaivoriteBoxProps> = ({ item, refetch }) => {
  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [timer, setTimer] = useState(7);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isDeletePopupOpen && timer > 0 && !isDeleting) {
      const id = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      setIntervalId(id);

      return () => {
        if (id) clearInterval(id);
      };
    } else if (timer === 0 && !isDeleting) {
      handleConfirmDelete();
    }
  }, [isDeletePopupOpen, timer, isDeleting]);

  const handleDeleteClick = () => {
    if (isDeleting) return; // Prevent repeated clicks
    setIsDeletePopupOpen(true);
    setTimer(7);
  };

  const handleConfirmDelete = () => {
    if (isDeleting) return; // Prevent repeated requests
    setIsDeleting(true);
    DeleteProduct(item.id.toString())
      .then((res) => {
        if (res.success) {
          refetch();
        }
      })
      .finally(() => {
        setIsDeleting(false);
        setIsDeletePopupOpen(false);
        setTimer(7);
        if (intervalId) clearInterval(intervalId);
      });
  };

  const handleCancelDelete = () => {
    setIsDeletePopupOpen(false);
    setTimer(7);
    if (intervalId) clearInterval(intervalId);
  };

  return (
    <div className={`w-full border px-4 py-4 bg-lightBlueGray rounded-md ${isDeleting ? 'opacity-50 pointer-events-none' : ''}`}>
      {!isDeletePopupOpen ? (
        <div className="flex">
          <Link href={`/product/${item.id}`}>
            <Image
              className="w-36 h-48 max-md:h-[113px] max-md:w-[113px] object-contain"
              alt={item.title}
              src={getImageUrl(item)}
              width={163}
              height={57}
              unoptimized
              onLoad={(e) => {
                const target = e.target as HTMLImageElement;
                target.classList.remove("blur-sm");
              }}
              loading="lazy"
            />
          </Link>
          <div className="w-full flex justify-between">
            <div className="flex justify-between w-full">
              <Link href={`/product/${item.id}`} className="mr-10 flex flex-col">
                <p className="text-customGray text-2xl max-md:text-sm line-clamp-2 font-bold">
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
              <div className="mt-14 ml-5 flex gap-4 max-md:mt-2 max-md:hidden">
                <Button
                  className="py-1 px-4 border bg-white text-CloudGray hover:bg-CloudGray hover:text-white disabled:opacity-50"
                  onClick={handleDeleteClick}
                  disabled={isDeleting}
                >
                  <i>
                    <Delete />
                  </i>{" "}
                  حذف
                </Button>
                <QuantityControl productId={item.id} />
              </div>
            </div>
          </div>
        </div>
      ) : (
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
              className={`h-full bg-gray-300  ${isDeletePopupOpen ? 'animate-progress' : ''}`}
              dir="ltr"
              style={{ width: isDeletePopupOpen ? '100%' : '0%' }}
            ></div>
          </div>
        </div>
      )}

      {!isDeletePopupOpen && (
        <div className="mt-14 ml-5 hidden gap-4 max-md:mt-2 max-md:flex w-full ">
          <Button
            className="py-1 font-normal max-md:w-full  px-4 border bg-white text-CloudGray hover:bg-CloudGray hover:text-white disabled:opacity-50"
            onClick={handleDeleteClick}
            disabled={isDeleting}
          >
            <i>
              <Delete />
            </i>{" "}
            حذف
          </Button>
          <QuantityControl productId={item.id} />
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

export default FaivoriteBox;