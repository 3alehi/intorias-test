import Breadcrumb from "@/components/Breadcrumb";
import ListPublisherBox from "@/components/ListPublisherBox";

import PublisherBox from "@/components/PublisherBox";

// Define MediaFile type to match the one used in ListPublisherBox
interface MediaFile {
  main_link?: string;
}
import { getListPublisher } from "@/utils/api/getListPublisher";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "نویسندگان مطرح امروز",
  description: "...",
};
export default async function Page() {
  const data = await getListPublisher();

  return (
    <div className="mb-[95px] max-md:mb-[77px]">
      <div className="max-md:px-4">
        <Breadcrumb
          items={[
            { label: "نویسندگان", href: "" },
          ]}
        />
      </div>
      <div
        className="w-full h-[159px] mb-16 max-md:mb-4 mt-4 max-md:h-[135px] px-10 flex flex-row items-center max-md:justify-center relative bg-cover bg-center rounded-lg"
        style={{
          backgroundImage: "url('/Baner.png')",
          backgroundSize: "100% 100%", // تنظیم اندازه تصویر به 100% عرض و ارتفاع
          backgroundPosition: "center", // قرار دادن تصویر در وسط دیو
          backgroundRepeat: "no-repeat", // جلوگیری از تکرار تصویر
        }}
      >
        <h1 className="font-black text-4xl text-customGray max-md:text-xl">
          نویسندگان
        </h1>
      </div>

      <p className="w-full lg:hidden md:flex md:justify-center mb-20 font-black text-customGray">
        {" "}
        پدیدآورندگان مطرح امروز
      </p>
      <div className="w-full max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-[30%_auto] gap-4 px-4 sm:px-6">
      <div className="hidden lg:flex  bg-light-gray rounded-r-2xl h-auto py-8 px-6 flex-col justify-center items-start">
        <p className="text-customGray font-black text-xl sm:text-2xl">
          نویسندگان مطرح امروز
        </p>
      </div>
      <ListPublisherBox data={data} />
    </div>
      {/* Bottom Grid Section */}
      <div className="mt-14 max-md:mt-10 max-sm:mt-8 grid grid-cols-6 max-xl:grid-cols-5 max-lg:grid-cols-4 max-md:grid-cols-3 max-sm:grid-cols-2 w-full gap-[1px] rounded-xl overflow-hidden px-4 max-sm:px-3">
        {data.data.map(
          (
            item: {
              name: string;
              id: string;
              books_count: number;
              gender: string;
              media_files: MediaFile[];
            },
            key: number
          ) => (
            <PublisherBox
              key={key}
              item={{
                ...item,
                title: item.name,
                gender: item.gender,
              }}
            />
          )
        )}
      </div>
    </div>
  );
}
