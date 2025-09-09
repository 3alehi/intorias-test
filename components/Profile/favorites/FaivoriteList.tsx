import { getProfileCollections } from "@/utils/api/getCollection";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import ListBox from "./ListBox";
import SaveIcon from "@/components/icons/SaveIcon";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ListBoxSkeleton from "@/components/Skeleton/ListBoxSkeleton";

type MediaFile = {
  collection_name: string;
  conversion_links?: {
    thumbnail_192_192?: string;
  };
};

type Products = {
  id: string;
  title: string;
  media_files: MediaFile[];
};

export type Collections = {
  id: number;
  title: string;
  products: Products[];
};

type GetProfileCollectionsResponse = {
  data: Collections[];
};

export default function FaivoriteList() {
  const {
    data,
    isLoading,
    refetch,
  } = useQuery<GetProfileCollectionsResponse>({
    queryKey: ["getProfileCollections"],
    queryFn: getProfileCollections,
    gcTime: 0,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {[...Array(4)].map((_, i) => (
          <ListBoxSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <div className="my-36 max-md:my-19 w-full flex justify-center">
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
            <Link href="/collections/list" className="flex items-center">
              لیست ها
              <ArrowLeft width={24} height={24} className="text-CloudGray" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 flex-col">
      {data.data.map((item) => (
        <ListBox key={item.id} data={{ ...item, id: String(item.id) }} refetch={refetch} />
      ))}
    </div>
  );
}
