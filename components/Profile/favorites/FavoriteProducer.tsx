"use client";
import { getWichListProducer } from "@/utils/api/getWichListProducer";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import BoxProducer from "./BoxProducer";
import { deletePublisher } from "@/utils/api/deletePublisher";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import SaveIcon from "@/components/icons/SaveIcon";
import BoxProducerSkeleton from "@/components/Skeleton/BoxProducerSkeleton";
interface Producer {
  id: string;
  title: string;
  media_files?: { main_link: string }[];
  books_count: number;
  media: string;
}

export default function FavoriteProducer() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["getWichListProducer"],
    queryFn: getWichListProducer,
    gcTime: 0,
  });

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const onDelete = (id: string) => {
    setDeletingId(id);
    deletePublisher(id)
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
            ناشر و تولیدکننده موردعلاقه خالیست!{" "}
          </p>
          <p className="mt-1 text-customGray font-light text-sm max-md:text-xs">
            در بین ناشرین و تولیدکننده‌ها بگردید و نشان دار کنید.{" "}
          </p>
          <div className="mt-5 flex gap-x-9 text-aquaBlue max-md:text-xs">
            <Link href="/publishers/list" className="flex items-center">
              ناشرین{" "}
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
          title={item.title}
          media={item.media_files?.[0]?.main_link ?? "/images/default.jpg"}
          booksCount={item.books_count}
          href="publisher"
          onDelete={onDelete}
          isDeleting={deletingId === item.id}
        />
      ))}
    </div>
  );
}
