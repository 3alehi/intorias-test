"use client";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import BoxProducer from "./BoxProducer";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import SaveIcon from "@/components/icons/SaveIcon";
import BoxProducerSkeleton from "@/components/Skeleton/BoxProducerSkeleton";
import { getWichlistCreator } from "@/utils/api/getWichlistCreator";
import { deleteLikeCreatore } from "@/utils/api/deleteLikeCreatore";
interface Producer {
  id: string;
  name: string;
  media_files?: { main_link: string }[];
  books_count: number;
  media: string;
  gender:string
}

export default function FavoritCreator() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["getWichlistCreator"],
    queryFn: getWichlistCreator,
    gcTime: 0,
  });

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const onDelete = (id: string) => {
    setDeletingId(id);
    deleteLikeCreatore(id)
      .then((res) => {
        if (res.data.message === "این مجموعه از لیست علاقه‌مندی ها خارج شد") {
          refetch();
        } 
      })
    
      .finally(() => {
        setDeletingId(null);
      });
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, index) => (
          <BoxProducerSkeleton key={index} />
        ))}
      </div>
    );
  }
  if (isError || !data?.data)
    return <p className="text-center mt-4">خطا در دریافت داده</p>;

  if (!data || data.data.length === 0) {
    return (
      <div className="my-36 max-md:my-19 w-full flex justify-center">
        <div className="flex flex-col items-center">
          <div className="w-[74px] h-[74px] rounded-full bg-lightBlueGray flex items-center justify-center">
            <SaveIcon />
          </div>
          <p className="mt-2 text-customGray text-lg max-md:text-base font-light">
            پدیدآورندگان موردعلاقه خالیست!{" "}
          </p>
          <p className="mt-1 text-customGray font-light text-sm max-md:text-xs">
            در بین پدیدآورندگان بگردید و لیست دلخواه خود را نشان دار کنید.{" "}
          </p>
          <div className="mt-5 flex gap-x-9 text-aquaBlue max-md:text-xs">
            <Link href="/authors/list" className="flex items-center">
              پدیدآورندگان{" "}
              <ArrowLeft width={24} height={24} className="text-CloudGray" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
      {data.data.map((item: Producer) => (
        <BoxProducer
          key={item.id}
          id={item.id}
          title={item.name}
          media={item.media_files?.[0]?.main_link}
          gender={item.gender}
          booksCount={item.books_count}
          href="creator"
          onDelete={onDelete}
          isDeleting={deletingId === item.id}
        />
      ))}
    </div>
  );
}
