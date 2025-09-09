import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getWachList } from "@/utils/api/getWachlist";
import FaivoriteBox from "./FaivoriteBox";
import FaivoriteBoxSkeleton from "@/components/Skeleton/FaivoriteBoxSkeleton";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SaveIcon from "@/components/icons/SaveIcon";

export default function Product() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["getWachList"],
    queryFn: getWachList,
    gcTime: 0,
  });

  if (isLoading) {
    return (
      <div className="flex gap-2 flex-col">
        {[...Array(4)].map((_, i) => (
          <FaivoriteBoxSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-2 flex-col">
      {!data.data.length ? (
        <div className="my-36 max-md:my-19 w-full flex justify-center">
          <div className="flex flex-col items-center">
            <div className="w-[74] h-[74] rounded-full bg-lightBlueGray flex items-center justify-center">
              <SaveIcon />
            </div>
            <p className="mt-2 text-customGray text-lg max-md:text-base font-light">
              محصولات موردعلاقه خالیست!
            </p>
            <p className="mt-1 text-customGray font-light text-sm max-md:text-xs">
              در محصولات بگردید و محصول دلخواه خود را نشان دار کنید.
            </p>
            <div className="mt-5 flex gap-x-9 text-aquaBlue max-md:text-xs">
              <div className="flex flex-col items-center ">
                <Link href={"/category/7"} className="flex items-center">
                  کتاب‌ها{" "}
                  <ArrowLeft
                    width={24}
                    height={24}
                    className="text-CloudGray"
                  />
                </Link>
                <Link href={"/category/19"} className="mt-2 flex items-center">
                  اسباب‌بازی‌ها{" "}
                  <ArrowLeft
                    width={24}
                    height={24}
                    className="text-CloudGray"
                  />
                </Link>
              </div>
              <div className="flex flex-col items-center">
                <Link className="flex items-center" href={"/category/20"}>
                  لوازم التحریر{" "}
                  <ArrowLeft
                    width={24}
                    height={24}
                    className="text-CloudGray"
                  />
                </Link>
                <Link href={"/category/18"} className="mt-2 flex items-center">
                  خنزل پنزل ها{" "}
                  <ArrowLeft
                    width={24}
                    height={24}
                    className="text-CloudGray"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {data?.data?.map((item: ItemForBuy) => {
            return <FaivoriteBox key={item.id} item={item} refetch={refetch} />;
          })}
        </>
      )}
    </div>
  );
}
