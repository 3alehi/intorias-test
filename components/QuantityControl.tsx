"use client";
import React, { useState } from "react";
import Shop from "./icons/Shop";
import Delete from "./icons/Delete";
import { Button } from "./ui/button";
import { addToCart } from "@/utils/api/addToCart";
import { removeToCart } from "@/utils/api/removeToCart";
import { useTotalItems } from "@/context/ContextCartShop";

type QuantityControlProps = {
  productId: number;
};

export default function QuantityControl({ productId }: QuantityControlProps) {
  const [loading, setLoading] = useState(false);
  const { totalItems, setTotalItems, data, refetch, isLoading } = useTotalItems();

  // پیدا کردن محصول بر اساس productId
  const product = data?.items?.find((item: {id:number}) => item.id === productId);

  // بررسی اینکه آیا محصول در سبد خرید وجود دارد
  const isInCart = product && product.quantity > 0;

  // بررسی اینکه آیا دکمه باید غیرفعال باشد
  const isDisabled = loading || isLoading || (product && product.quantity >= product.in_stock_count);

  const handleAddToCart = () => {
    setLoading(true);
    addToCart(productId, 1)
      .then((res) => {
        if (res.success) {
          setTotalItems(totalItems + 1);
          // به‌روزرسانی data و منتظر ماندن تا کامل شود
          return refetch();
        } 
      })
    
      .finally(() => {
        setLoading(false);
      });
  };

  const handleRemoveFromCart = () => {
    if (!product) return;
    
    setLoading(true);
    removeToCart(productId, 1)
      .then((res) => {
        if (res.success) {
          setTotalItems(totalItems - 1);
          // به‌روزرسانی data و منتظر ماندن تا کامل شود
          return refetch();
        } 
      })
     
      .finally(() => {
        setLoading(false);
      });
  };

  // اگر محصول در سبد خرید است، کنترل‌های کم و زیاد را نمایش بده
  if (isInCart) {
    return (
      <div className="bg-white rounded-full text-customGray flex text-2xl h-[45px] items-center justify-center max-md:w-full">
        <button
          className="mx-6 cursor-pointer disabled:text-gray-200 disabled:cursor-not-allowed max-md:text-2xl"
          onClick={handleAddToCart}
          disabled={isDisabled}
        >
          +
        </button>
        <div className="mx-3 flex items-center justify-center min-w-[40px] h-6  max-md:text-2xl">
          {loading || isLoading ? (
            <div className="w-6 h-6 border-4 border-t-4 border-aquaBlue border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <div className="flex items-center justify-center font-light text-lg w-6 h-6">
              {product.quantity}
            </div>
          )}
        </div>
        <button
          className="mx-6 cursor-pointer disabled:text-gray-200 disabled:cursor-not-allowed max-md:text-2xl"
          onClick={handleRemoveFromCart}
          disabled={loading || isLoading || product.quantity <= 0}
        >
          {product.quantity === 1 ? (
            <span className="text-customRed">
              <Delete />
            </span>
          ) : (
            "-"
          )}
        </button>
      </div>
    );
  }

  // اگر محصول در سبد خرید نیست، دکمه "انتقال به سبد خرید" را نمایش بده
  return (
    <Button
      className="py-1 px-4 w-full text-customRed border border-customRed bg-white hover:bg-red-500 disabled:cursor-not-allowed hover:text-white transition-all"
      onClick={handleAddToCart}
      disabled={isDisabled}
    >
      <i>
        <Shop />
      </i>{" "}
      {loading || isLoading ? "در حال افزودن..." : "انتقال به سبد خرید"}
    </Button>
  );
}