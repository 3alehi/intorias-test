import React from "react";
import Image from "next/image";

interface OrderItem {
  media_files?: { main_link: string }[];
  quantity: number;
  price_formatted: string;
}

interface OrderNowProps {
  items: OrderItem;
}

const OrderHowShipping: React.FC<OrderNowProps> = ({ items }) => {
  return (
    <div className="border rounded-lg max-md:rounded-sm w-fit p-1 px-1 max-md:p-0">
      <div className="relative mb-3">
        <Image
          alt="product image"
          src={items.media_files?.[0]?.main_link || "/fallback-image-url"}
          className="w-[75px] h-[75px] max-md:rounded-md rounded-lg object-cover overflow-hidden max-md:w-[70px] max-md:h-[70px] transition-all duration-500 ease-in-out"
          width={75}
          height={75}
          loading="lazy"
          placeholder="blur"
          blurDataURL="/placeholder-blur.png" // تصویر placeholder برای لودینگ
        />

        <p className="absolute bottom-1 left-1 bg-lightGray px-1 max-md:text-[10px] pt-1 rounded text-customGray w-5 h-5 flex items-center justify-center">
          {items.quantity}
        </p>
      </div>
      <div className="flex justify-center items-center w-full">
        <p className="text-customGray flex justify-between font-bold text-[10px] max-md:mb-2">
          {items.price_formatted}
        </p>
      </div>
    </div>
  );
};

export default OrderHowShipping;