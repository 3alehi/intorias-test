"use client";
import React, { useState } from "react";
import Link from "next/link";
import calculatePriceDrop from "@/utils/helper/Offer";
import Star from "./icons/Star";
import { usePathname } from "next/navigation";
import Image from "next/image";

interface CollectionProps {
  id: number;
  title: string;
  main_price_formatted: string;
  price_formatted: string;
  price: number;
  main_price: number;
  src: { main_link: string, conversion_links: { large_thumbnail_260_260: string }, collection_name: string }[];







  key: number;
  page: number;
}

const BoxProductSpecial: React.FC<CollectionProps> = ({
  id,
  title,
  main_price_formatted,
  price_formatted,
  price,
  main_price,
  src,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const frontImage = src.find((image) => image.collection_name === "book_front_image");
  const backImage = src.find((image) => image.collection_name === "book_back_image");
  const normalProductImage = src.find((image) => image.collection_name === "normal_product_main_image");

  const imageSrc = isHovered && backImage
    ? backImage.conversion_links.large_thumbnail_260_260
    : frontImage
    ? frontImage.conversion_links.large_thumbnail_260_260
    : normalProductImage
    ? normalProductImage.conversion_links.large_thumbnail_260_260
    : ""; 
  const pathname = usePathname();

  return (
    <Link href={`/product/${id}`}>
      <div
        className={`border  rounded-lg max-md:h-[210px] ${
          pathname.includes("/special") || pathname == "/"
            ? "border-customRed"
            : "border-lightGrayBlue"
        } py-1 px-4 bg-white`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div>
          <div className="w-full flex justify-center">
            <div
              className={`h-[250px] w-[250px] ${
                pathname.includes("/special")
                  ? "max-md:h-[123px]"
                  : "max-md:h-[133px]"
              } max-md:w-[133px] `}
            >
              {imageSrc && (
           <Image
           src={imageSrc}
           alt={title}
           className="object-contain transition-opacity duration-700 ease-in-out w-full h-full"
           width={250} // تعیین عرض تصویر
           height={250} // تعیین ارتفاع تصویر
         />
              )}
            </div>
          </div>
        </div>

        <div>
            <>
              <p
                className={`mt-1 max-md:mt-1 text-charcoal text-lg font-light line-clamp-1 max-md:text-[10px]`}
              >
                {title}
              </p>
              <p className="mt-5 max-md:mt-0 text-dark-gray text-sm font-normal invisible max-md:hidden ">
                مجموعه شعر
              </p>
            </>
          
          <div
            className={` mt-2 max-md:mt-0 font-extralight flex justify-between items-center`}
          >
            <p className="flex text-customGray">
              <Star />
              <span className="text-sm  max-md:text-[9px]"> 4.3</span>
            </p>
            {price_formatted !== main_price_formatted && (
              <p className="line-through text-CloudGray max-md:text-[9px] ">
                {main_price_formatted}
              </p>
            )}
          </div>
          <div
            className={`flex items-center max-md:mb-0 mb-3 
         font-medium text-xl max-md:text-[10px] justify-between `}
          >
            <p
              className={`text-customRed  ${
                price === main_price && "invisible"
              }`}
            >
              {calculatePriceDrop(main_price, price)}
            </p>
            <p className="text-dark-gray">{price_formatted}</p>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default BoxProductSpecial