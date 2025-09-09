"use client";
import React, { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import DropDown from "../icons/DropDown";
import { addToCart } from "@/utils/api/addToCart";
import { removeToCart } from "@/utils/api/removeToCart";
import Image from "next/image";
import ChangeToNextBuy from "../icons/ChangeToNextBuy";
import DeleteProduct from "../icons/DeleteProduct";
import Delete from "../icons/Delete";
import { getTokenFromCookie } from "@/utils/helper/getCooki";
import {
  deleteProductById,
  getquantityById,
  getTotalquantity,
  increasequantityById,
  MinesquantityById,
} from "@/utils/helper/setProductBuy";
import ReBack from "../icons/ReBack";
import toast from "react-hot-toast";
import { useTotalItems } from "@/context/ContextCartShop";
import Link from "next/link";
import calculatePriceDrop from "@/utils/helper/Offer";
import Surprise from "../icons/Surprise";

interface BoxBuyProductProps {
  item: ItemForBuy;
  refetch: () => void;
  getProduct: () => void;
  setTotalItems: (total: number) => void;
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

const BoxBuyProduct: React.FC<BoxBuyProductProps> = ({
  item,
  refetch,
  getProduct,
}) => {
  const isLogin = getTokenFromCookie();
  const { totalItems, setTotalItems, isLoading } = useTotalItems();

  const [loadingQuantity, setLoadingQuantity] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [LocalBuy, setLocalBuy] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [displayQuantity, setDisplayQuantity] = useState(0);

  useEffect(() => {
    setLocalBuy(getquantityById(item.id));
  }, [item.id]);

  useEffect(() => {
    const currentQuantity = isLogin ? item.quantity : LocalBuy;
    setDisplayQuantity(currentQuantity);
  }, [isLogin, item.quantity, LocalBuy]);

  useEffect(() => {
    const initialQuantity = isLogin ? item.quantity : getquantityById(item.id);
    setDisplayQuantity(initialQuantity);
  }, [isLogin, item.quantity, item.id]);

  useEffect(() => {
    if (showDeleteConfirm) {
      const timeoutId = setTimeout(() => {
        setIsDeleting(true);
        handleConfirmDelete();
      }, 7000);
      return () => clearTimeout(timeoutId);
    }
  }, [showDeleteConfirm]);

  const handleAddToCart = async () => {
    const currentQuantity = isLogin ? item.quantity : LocalBuy;
    if (
      currentQuantity >= (item.max_number ?? Infinity) ||
      currentQuantity >= item.in_stock_count
    ) {
      toast.error("تعداد محصول نمی‌تواند بیشتر از حد مجاز یا موجودی باشد.");
      return;
    }

    if (isLogin) {
      try {
        setLoadingQuantity(true);
        setDisabled(true);

        await addToCart(item.id, 1);
        await refetch();

        setTotalItems((prev) => prev + 1);
      } finally {
        setLoadingQuantity(false);
        setDisabled(false);
      }
    } else {
      addLocalBuy();
      setTotalItems(getTotalquantity());
    }
  };

  const handleRemoveFromCart = async () => {
    if (isLogin) {
      setLoadingQuantity(true);
      setDisabled(true);

      try {
        if (item.quantity === 1) {
          setShowDeleteConfirm(true);
        } else {
          await removeToCart(item.id, 1);
          await refetch();
          setTotalItems((prev) => Math.max(0, prev - 1));
        }
      } finally {
        setLoadingQuantity(false);
        setDisabled(false);
      }
    } else {
      if (LocalBuy === 1) {
        setShowDeleteConfirm(true);
      } else {
        minesLocalBuy();
        setTotalItems(getTotalquantity());
      }
    }
  };

  function addLocalBuy() {
    if (
      LocalBuy >= (item.max_number ?? Infinity) ||
      LocalBuy >= item.in_stock_count
    ) {
      toast.error("تعداد محصول نمی‌تواند بیشتر از حد مجاز یا موجودی باشد.");
      return;
    }
    increasequantityById(item.id);
    setLocalBuy((prev) => prev + 1);
  }

  function minesLocalBuy() {
    MinesquantityById(item.id);
    setLocalBuy((prev) => prev - 1);
  }

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = () => {
    setIsDeleting(true);

    if (isLogin) {
      removeToCart(item.id, item.quantity).then((res) => {
        if (res.success) {
          setTotalItems((prev) => Math.max(0, prev - item.quantity));
          refetch();
          setShowDeleteConfirm(false);
        }
      });
    } else {
      deleteProductById(item.id);
      getProduct();
      setTotalItems(getTotalquantity());
      setShowDeleteConfirm(false);
    }
  };

  const currentQuantity = isLogin ? item.quantity : LocalBuy;
  const displayCurrentQuantity = loadingQuantity
    ? displayQuantity
    : currentQuantity;

  const isAddDisabled =
    disabled ||
    isDeleting ||
    currentQuantity >= (item.max_number ?? Infinity) ||
    currentQuantity >= item.in_stock_count;

  // 🚨 شرط اضافه‌شده برای نمایش هشدار
  const isOverLimit =
    currentQuantity > (item.max_number ?? Infinity) ||
    currentQuantity > item.in_stock_count;

  return (
    <div
      className={`w-full relative bg-lightBlueGray border border-lightGrayBlue rounded-lg ${
        isDeleting ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      <div
        className={`grid ${
          showDeleteConfirm ? "grid-cols-1" : "grid-cols-2"
        } p-4 max-md:grid-cols-1`}
      >
        {!showDeleteConfirm && (
          <div className="flex max-md:w-full">
            <div className="flex flex-col max-md:w-[113px]">
              <div className="w-[193px] h-[193px] max-md:w-full max-md:h-[113px] bg-lightGrayBlue flex items-center justify-center overflow-hidden">
                <Link href={`/product/${item.id}`}>
                  <Image
                    alt={item.title}
                    src={getImageUrl(item)}
                    width={193}
                    height={193}
                    unoptimized
                    className="object-contain"
                    loading="lazy"
                  />
                </Link>
              </div>
              <div className="bg-white w-full max-md:px-4 h-[36px] mt-3 hidden max-md:flex rounded-full py-3 text-customGray items-center justify-between text-sm">
                <button
                  className="cursor-pointer disabled:text-gray-200 disabled:cursor-not-allowed max-md:text-2xl"
                  onClick={handleAddToCart}
                  disabled={isAddDisabled}
                >
                  +
                </button>
                <span className="min-w-[30px] min-h-[20px] flex items-center justify-center">
                  {loadingQuantity ? (
                    <div className="w-4 h-4 border-2 border-t-2 border-aquaBlue border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <div className="flex items-center justify-center flex-col font-light text-xs">
                      {displayCurrentQuantity}
                      {isAddDisabled && (
                        <p className="text-[10px] text-customRed">حداکثر</p>
                      )}
                    </div>
                  )}
                </span>
                <button
                  className="cursor-pointer disabled:text-gray-200 disabled:cursor-not-allowed max-md:text-2xl"
                  onClick={handleRemoveFromCart}
                  disabled={disabled || currentQuantity <= 0}
                >
                  {currentQuantity === 1 ? (
                    <span className="text-customRed">
                      <Delete />
                    </span>
                  ) : (
                    "-"
                  )}
                </button>
              </div>
             
            </div>
            <div className="mr-4 flex flex-col text-customGray max-md:text-darkGray">
              <p className="font-bold text-2xl text-charcoal line-clamp-1 max-md:line-clamp-2 max-md:font-normal max-md:text-sm max-md:text-customGray max-md:w-[128px]">
                {item.title}
              </p>
              <p className="mt-1 font-light max-md:font-bold max-md:text-xs">
                {item.structure_title}
              </p>
              <p className="mt-3 font-light max-md:font-bold max-md:text-xs">
                انتشارات مهرک
              </p>
              <p className="text-customRed mt-2 text-sm font-medium max-md:font-bold max-md:text-[9px]">
                {item.main_price - item.price !== 0 && (
                  <>{calculatePriceDrop(item.main_price, item.price)}تخفیف</>
                )}
              </p>
              <p className="text-lg font-medium mt-1 max-md:text-sm max-md:font-bold">
                {(item.price * displayCurrentQuantity).toLocaleString()} تومان
              </p>
            </div>
          </div>
        )}

        {!showDeleteConfirm && (
          <div className="w-full">
            <div className="absolute top-0 left-0 px-4">
              <DropdownMenu dir="rtl">
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="bg-transparent border-none p-0"
                  >
                    <DropDown />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="bg-lightGray w-fit rounded-md shadow-2xl text-sm font-light font-vazirmatn text-customGray absolute left-2 top-[-48px] mt-2"
                  style={{ minWidth: "150px", maxWidth: "300px" }}
                >
                  <DropdownMenuItem
                    disabled
                    className="cursor-pointer p-2 rounded-md w-full whitespace-nowrap"
                  >
                    <ChangeToNextBuy />
                    انتقال به خرید بعدی
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer p-2 rounded-md w-full whitespace-nowrap hover:text-customRed"
                    onClick={handleDeleteClick}
                  >
                    <DeleteProduct />
                    حذف از سبد خرید
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="flex items-center justify-center flex-col max-md:items-start w-full h-full z-50">
              <div className="bg-white max-md:hidden rounded-full text-customGray flex text-2xl h-[56px]">
                <button
                  className="mx-6 cursor-pointer disabled:text-gray-200 disabled:cursor-not-allowed max-md:text-2xl"
                  onClick={handleAddToCart}
                  disabled={isAddDisabled}
                >
                  +
                </button>
                <span className="mx-3 flex items-center justify-center min-w-[40px] min-h-[40px]">
                  {loadingQuantity ? (
                    <div className="w-6 h-6 border-2 border-t-2 border-aquaBlue border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <div className="flex flex-col items-center justify-center font-light text-lg">
                      {displayCurrentQuantity}
                      {isAddDisabled && (
                        <p className="text-xs text-customRed leading-none">
                          حداکثر
                        </p>
                      )}
                    </div>
                  )}
                </span>
                <button
                  className="mx-6 cursor-pointer disabled:text-gray-200 disabled:cursor-not-allowed max-md:text-2xl"
                  onClick={handleRemoveFromCart}
                  disabled={disabled || currentQuantity <= 0}
                >
                  {currentQuantity === 1 ? (
                    <span className="text-customRed">
                      <Delete />
                    </span>
                  ) : (
                    "-"
                  )}
                </button>
              </div>
              {/* 🚨 متن هشدار زیر باکس دسکتاپ */}
              {isOverLimit && (
                <p className="md:text-sm text-xs text-customRed mt-2  text-start flex items-center">
              <span className="ml-2"><Surprise/></span>   <span> تعداد انتخابی بیشتر از موجودی/حد مجاز است </span>
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {showDeleteConfirm && (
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
            onClick={() => {
              setShowDeleteConfirm(false);
            }}
          >
            <ReBack />
            <span className="mr-3 font-light text-customGray">
              بازگرداندن محصول
            </span>
          </p>
          <div className="absolute bottom-0 right-0 w-full h-2 bg-[#FFE1B5]  rounded-full overflow-hidden">
            <div
              className={`h-full bg-gray-300  ${
                showDeleteConfirm ? "animate-progress" : ""
              }`}
              style={{ width: showDeleteConfirm ? "100%" : "0%" }}
            ></div>
          </div>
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

export default BoxBuyProduct;
