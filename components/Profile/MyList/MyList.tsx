"use client";

import Save from "@/components/icons/Save";
import SaveIcon from "@/components/icons/SaveIcon";
import ShowList from "@/components/List/ShowList";
import ListBoxSkeleton from "@/components/Skeleton/ListBoxSkeleton";
import getAllList from "@/utils/api/getAllList";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import React, { useState } from "react";
import ListBox from "./ListBox";

// تایپ محصول
type Product = {
  id: number;
  title: string;
  media_files: {
    collection_name: string;
    conversion_links?: {
      thumbnail_192_192?: string;
    };
  }[];
};

// تایپ مجموعه
export type Collection = {
  id: number;
  title: string;
  items: Product[];
};

// تایپ داده‌های بازگشتی از API
type GetAllListResponse = {
  collections: Collection[];
};

export default function MyList() {
  const [show, setShow] = useState<boolean>(false);

  const { data, isLoading, refetch } = useQuery<GetAllListResponse>({
    queryKey: ["getAllList"],
    queryFn: () => getAllList(),
    gcTime: 0,
  });

  if (isLoading)
    return (
      <div className="flex flex-col gap-4 max-md:px-4">
        {[...Array(4)].map((_, i) => (
          <ListBoxSkeleton key={i} />
        ))}
      </div>
    );

  if (!data?.collections || data.collections.length === 0) {
    return (
      <div className="my-36 max-md:my-19 w-full flex justify-center max-md:px-4">
        <div className="flex flex-col items-center">
          <div className="w-[74px] h-[74px] rounded-full bg-lightBlueGray flex items-center justify-center">
            <SaveIcon />
          </div>
          <p className="mt-2 text-customGray text-lg max-md:text-base font-light">
            محصولات موردعلاقه خالیست!
          </p>
          <p className="mt-1 text-customGray font-light text-sm max-md:text-xs">
            در لیست‌ها بگردید و لیست دلخواه خود را نشان دار کنید.
          </p>
          <div className="mt-5 flex gap-x-9 text-aquaBlue max-md:text-xs">
            <p
              className="flex items-center cursor-pointer"
              onClick={() => {
                setShow(true);
              }}
            >
              ایجاد لیست
              <ArrowLeft width={24} height={24} className="text-CloudGray" />
            </p>
          </div>
        </div>
        {show && (
          <ShowList setIsOpen={setShow} isOpen={show} refetch={refetch} />
        )}
      </div>
    );
  }

  return (
    <div className="max-md:px-4">
      <div className="w-full flex justify-end">
        <button
          onClick={() => setShow(true)}
          className="flex  items-center text-aquaBlue border rounded-lg py-3 px-8 cursor-pointer mb-2 transform transition-all duration-300 hover:bg-aquaBlue hover:text-white hover:scale-105 active:scale-95"
        >
          <i className="ml-2">
            <Save />
          </i>
          ایجاد لیست جدید
        </button>
      </div>
      <div className="flex gap-3 flex-col mt-5">
        {data.collections.map((collection) => (
          <ListBox
            key={collection.id}
            data={{ ...collection, items: collection.items }}
            refetch={refetch}
          />
        ))}
      </div>
      {show && <ShowList setIsOpen={setShow} isOpen={show} refetch={refetch} />}
    </div>
  );
}
