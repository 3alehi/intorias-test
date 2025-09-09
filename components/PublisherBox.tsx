"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import Image from "next/image"; // اضافه کردن Image از next/image

interface MediaFile {
  main_link?: string;
}

interface PublisherItem {
  name: string;
  title:string;
  id: string;
  books_count: number;
  gender:string;
  media_files: MediaFile[];
}

interface PublisherBoxProps {
  item: PublisherItem;
}

const PublisherBox: React.FC<PublisherBoxProps> = ({ item }) => {
  const defaultImage = item.gender == '1' ? "/man.png" : "/woman.png"; 
  const pathname = usePathname();
  const publisherLink = `/${
    pathname.includes("publishers/list") ? "publisher" : "creator"
  }/${item.id}`;

  return (
    <Link href={publisherLink} className="border px-5 max-md:px-3 max-sm:px-2">
      <div className="w-full flex flex-col items-center justify-center mt-7 max-md:mt-5 max-sm:mt-4">
        <Image
          className="w-[128px] max-lg:w-[100px] max-md:w-[80px] max-sm:w-[60px] max-sm:h-[60px] border-8 max-md:border-6 max-sm:border-4 object-cover border-light-gray h-[128px] max-lg:h-[100px] max-md:h-[80px] rounded-full"
          src={item.media_files[0]?.main_link || defaultImage}
          alt="پروفایل"
          width={128}
          height={128}
          loading="lazy"
          placeholder="blur"
          blurDataURL="/placeholder-blur.png"
        />
        <p className="mt-1 text-xl max-lg:text-lg max-md:text-base max-sm:text-sm font-light text-charcoal line-clamp-1 text-center w-full px-1 max-w-full">
          {item.name ? item.name : item.title}
        </p>
        <div className="w-full flex justify-between my-3 max-md:my-2 max-sm:my-1 text-current text-sm max-md:text-xs max-sm:text-[10px] font-extralight px-1">
          <p className="truncate flex-1 text-right">
            {!pathname.includes("/publishers/list") && (
              <>
                {item.books_count === 0
                  ? ""
                  : `${item.books_count} اثر`}
              </>
            )}
          </p>
          <p className="truncate flex-shrink-0 mr-2">مشاهده</p>
        </div>
      </div>
    </Link>
  );
};

export default PublisherBox;