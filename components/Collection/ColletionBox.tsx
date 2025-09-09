"use client";
import React, { useState } from "react";
import Image from "next/image";
import Star from "../icons/Star";
import calculatePriceDrop from "@/utils/helper/Offer";
import { usePathname } from "next/navigation";
import Link from "next/link";

interface MediaFile {
  main_link: string;
  conversion_links?: {
    thumbnail_192_192?: string;
    large_thumbnail_260_260?: string;
  };
  collection_name?: string;
}

interface Img {
  media_files: MediaFile[];
}

interface ColletionBoxProps {
  counter: number;
  id: number;
  src: MediaFile[];
  title: string;
  main_price_formatted: string;
  price_formatted: string;
  price: number;
  main_price: number;
  page: number;
}

const getImageUrl = (item: Img, preferSecondImage: boolean = false): string => {
  const mediaFiles = item.media_files;

  if (preferSecondImage && mediaFiles.length > 1) {
    const secondImage = mediaFiles[1];
    return (
      secondImage.conversion_links?.large_thumbnail_260_260 ||
      secondImage.conversion_links?.thumbnail_192_192 ||
      secondImage.main_link ||
      "/box-open.png"
    );
  }

  const frontImage = mediaFiles.find(
    (file) => file.collection_name === "book_front_image"
  );
  if (frontImage?.conversion_links?.large_thumbnail_260_260) {
    return frontImage.conversion_links.large_thumbnail_260_260;
  }

  const mainImage = mediaFiles.find(
    (file) => file.collection_name === "normal_product_main_image"
  );
  if (mainImage?.conversion_links?.large_thumbnail_260_260) {
    return mainImage.conversion_links.large_thumbnail_260_260;
  }

  return "/box-open.png";
};

const ColletionBox: React.FC<ColletionBoxProps> = ({
  id,
  title,
  main_price_formatted,
  price_formatted,
  price,
  main_price,
  src,
  page,
  counter,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const isBook = src.some(
    (image) =>
      image.collection_name === "book_front_image" ||
      image.collection_name === "book_back_image"
  );

  const item: Img = { media_files: src };
  const frontImageSrc = getImageUrl(item);
  const backImageSrc = isBook
    ? src.find((image) => image.collection_name === "book_back_image")
      ? src.find((image) => image.collection_name === "book_back_image")
          ?.conversion_links?.large_thumbnail_260_260 ||
        src.find((image) => image.collection_name === "book_back_image")
          ?.conversion_links?.thumbnail_192_192 ||
        src.find((image) => image.collection_name === "book_back_image")?.main_link ||
        "/box-open.png"
      : null
    : getImageUrl(item, true);

  const rout = usePathname();
  const booknum = (page - 1) * 12 + 1;

  return (
    <Link href={`/product/${id}`}>
      <div
        className={`border rounded-lg ${
          rout.includes("/special") ? "border-customRed" : "border-lightGrayBlue"
        } py-1 px-4 max-md:px-1 max-md:py-3 relative 
        max-md:grid max-md:grid-cols-[118px_auto]`}
      >
        <div>
          <div className="w-full flex justify-center relative">
            <div className="relative aspect-square w-full max-w-[250px] max-md:max-w-[113px]">
              {backImageSrc ? (
                <>
                  <Image
                    src={frontImageSrc}
                    alt={`${title} - front`}
                    fill
                    className={`object-contain transition-opacity duration-500 ease-in-out ${
                      isHovered ? "opacity-0" : "opacity-100"
                    }`}
                    sizes="(max-width: 768px) 113px, 250px"
                  />
                  <Image
                    src={backImageSrc}
                    alt={`${title} - back`}
                    fill
                    className={`object-contain transition-opacity duration-500 ease-in-out ${
                      isHovered ? "opacity-100" : "opacity-0"
                    }`}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                    sizes="(max-width: 768px) 113px, 250px"
                  />
                </>
              ) : (
                <Image
                  src={frontImageSrc}
                  alt={title}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 113px, 250px"
                />
              )}
            </div>
          </div>

          {!rout.includes("/search") &&
            !rout.includes("/special") &&
            !rout.includes("/publisher") &&
            !rout.includes("/creator") &&
            !rout.includes("/category") &&
            !rout.includes("/award") &&
            !rout.includes("/product") && (
              <div className="absolute top-0 right-0 p-4">
                <p className="bg-light-gray text-turquoise text-2xl max-md:text-xl font-medium px-5 py-2 max-md:py-1 max-md:px-3 rounded-bl-3xl rounded-lg left-4">
                  {booknum + counter}
                </p>
              </div>
            )}
        </div>

        <div className="max-md:mr-2">
          <p className="mt-1 text-charcoal text-lg font-light max-md:mt-0 max-md:text-xs max-md:font-bold line-clamp-2 sm:min-h-[78px]">
            {title}
          </p>
          <p className="text-dark-gray text-sm font-normal invisible max-md:mt-12 max-md:text-xs max-md:font-extralight">
            مجموعه شعر
          </p>
          <div className="mt-3 font-extralight flex justify-between items-center max-md:mt-0">
            <p className="flex text-customGray">
              <Star />
              <span className="text-sm max-md:text-xs max-md:font-extralight">4.3</span>
            </p>
            <p className={`line-through text-CloudGray max-md:text-[10px] max-md:font-light ${price === main_price ? "invisible" : ""}`}>
    {main_price_formatted}
  </p>
          </div>
          <div className="flex items-center mt-3 font-medium text-xl justify-between max-md:mt-1 mb-3 max-md:mb-0 min-h-[28px]">
  <p
    className={`text-customRed max-md:text-xs max-md:font-medium ${
      price === main_price ? "invisible" : ""
    }`}
  >
    {calculatePriceDrop(main_price, price)}
  </p>
  <p className="text-dark-gray max-md:text-sm max-md:font-medium">
    {price_formatted}
  </p>
</div>

        </div>
      </div>
    </Link>
  );
};

export default ColletionBox;
