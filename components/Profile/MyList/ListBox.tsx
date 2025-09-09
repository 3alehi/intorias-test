"use client";
import ArrowLeft from "@/components/icons/ArrowLeft";
import DropDown from "@/components/icons/DropDown";
import Save from "@/components/icons/Save";
import EditList from "@/components/List/EditList";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteList } from "@/utils/api/deleteList";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

export type MediaFile = {
  collection_name: string;
  conversion_links?: {
    thumbnail_192_192?: string;
  };
};

export type Product = {
  id: number;
  title: string;
  media_files: MediaFile[];
};

export type CollectionItem = {
  id: number;
  title: string;
  items: Product[];
};

type Props = {
  data: CollectionItem;
  refetch: () => void;
};

export default function ListBox({ data, refetch }: Props) {
  const [editList, setEditList] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const getProductImage = (product: Product): string => {
    const frontImage = product.media_files.find(
      (media) => media.collection_name === "book_front_image"
    );
    if (frontImage?.conversion_links?.thumbnail_192_192) {
      return frontImage.conversion_links.thumbnail_192_192;
    }

    const mainImage = product.media_files.find(
      (media) => media.collection_name === "normal_product_main_image"
    );
    if (mainImage?.conversion_links?.thumbnail_192_192) {
      return mainImage.conversion_links.thumbnail_192_192;
    }

    return "/default-image.jpg";
  };

  const maxToShow = isMobile ? 4 : 6;
  const hasMore = data.items.length > maxToShow;
  const productsToDisplay = hasMore
    ? data.items.slice(0, maxToShow - 1)
    : data.items;

  const remainingCount = data.items.length - productsToDisplay.length;

  return (
    <div className="border border-lightGrayBlue bg-lightBlueGray rounded-2xl overflow-hidden">
      <div className="py-3 px-4 w-full flex justify-between items-center ">
        <div className="flex flex-col">
        <Link
  href={`/profile/myList/show/${data.id}`}
  className={`text-customGray cursor-pointer text-sm font-medium flex items-center `}

  
>
  {data.title}
  <span className="text-aquaBlue mr-1">
    <ArrowLeft className="w-[13px] h-[14px]" />
  </span>
</Link>

        </div>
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
            className="bg-lightGray w-fit rounded-md shadow-2xl text-sm font-light font-vazirmatn text-customGray absolute left-2 top-[-48px] mt-2 z-50"
            style={{ minWidth: "150px", maxWidth: "300px" }}
          >
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => setEditList(true)}
            >
              ویرایش لیست
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                deleteList(data.id)
                  .then((res) => {
                    if (res.success) {
                      refetch();
                    } else {
                      toast.error("خطا در حذف لیست");
                    }
                  })
                 
              }}
              className="cursor-pointer hover:bg-gray-200 p-2 rounded-md w-full whitespace-nowrap"
            >
              حذف لیست
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex gap-1 p-4 min-h-[148px] items-center justify-start">
        {data.items.length > 0 ? (
          <>
            {productsToDisplay.map((product) => (
              <div key={product.id}>
                <Image
                  width={148}
                  height={148}
                  src={getProductImage(product)}
                  alt={product.title}
                  className="w-[148px] h-[148px] object-cover overflow-hidden rounded"
                />
              </div>
            ))}
            {hasMore && (
              <Link
                href={`/profile/myList/show/${data.id}`}
                className="w-[148px] h-[148px] flex items-center justify-center  rounded text-lg font-bold text-gray-600"
              >
                {remainingCount}+
              </Link>
            )}
          </>
        ) : (
          <div className="w-full flex flex-col justify-center items-center text-center">
          <p className="flex items-center text-customGray text-sm font-light">
            محصول دلخواه خود را با <span className="mx-1"><Save /></span> به لیست اضافه کنید.
          </p>
        
          <div className="mt-5 flex gap-x-9 text-aquaBlue max-md:text-xs items-center">
            <Link href={"/category/7"} className="flex items-center">
              کتاب‌ها{" "}
              <ArrowLeft className="text-CloudGray ml-1" />
            </Link>
        
            <Link href={"/category/19"} className="flex items-center">
              اسباب‌بازی‌ها{" "}
              <ArrowLeft className="text-CloudGray ml-1" />
            </Link>
        
            <Link href={"/category/20"} className="flex items-center">
              لوازم التحریر{" "}
              <ArrowLeft className="text-CloudGray ml-1" />
            </Link>
        
            <Link href={"/category/18"} className="flex items-center">
              خنزل پنزل ها{" "}
              <ArrowLeft className="text-CloudGray ml-1" />
            </Link>
          </div>
        </div>
        
        )}
      </div>

      <EditList
        isOpen={editList}
        setIsOpen={setEditList}
        data={{ ...data, id: String(data.id) }}
        refetch={refetch}
      />
    </div>
  );
}
