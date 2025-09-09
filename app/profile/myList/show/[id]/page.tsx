"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import Back from "@/components/icons/Back";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import getMyList from "@/utils/api/getMyList";
import { ArrowRight } from "lucide-react";
import BoxProductList from "@/components/Profile/MyList/BoxProductList";
import BoxProductListSkeleton from "@/components/Skeleton/BoxProductListSkeleton";


const Page: React.FC = () => {
  const { id } = useParams();

  const { data, isLoading  } = useQuery({
    queryKey: ["myList", id],
    queryFn: () => getMyList(id as string),
  });
  if (isLoading) {
    return (
      <div className="space-y-2">
        <BoxProductListSkeleton />
        <BoxProductListSkeleton />
        <BoxProductListSkeleton />
        <BoxProductListSkeleton />
      </div>
    );
  }

  return (
    <div className="mb-20">
      <Link
        href={"/profile/wishlists#mylist"}
        className="hidden max-md:block mt-7 px-4"
      >
        <p className="text-text-sm flex text-customGray items-center">
          <Back />
          <span className="mr-4">لیست های من </span>
        </p>
      </Link>
      <div className="flex justify-between pr-10 max-md:mt-8 max-md:pr-3 max-md:border-b">
        <div className="flex relative items-end overflow-x-auto whitespace-nowrap max-md:pr-4 scrollbar-hide">
          <Link
            href={"/profile/wishlists#mylist"}
            className="text-customGray cursor-pointer max-md:hidden"
          >
            <ArrowRight />
          </Link>
          <div className="relative">
            <p
              className={`px-5 max-md:text-base cursor-pointer mb-2  ${"text-turquoise font-medium"}`}
            >
              {data.title}
            </p>
            <motion.div
              layoutId="underline"
              className="absolute rounded-2xl bottom-0 left-0 w-full mt-2"
              style={{
                height: "3px",
                backgroundColor: "#36BABB",
              }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          </div>
        </div>
      </div>

      <div className="border max-md:border-none rounded-2xl border-lightGrayBlue2 py-6 px-4 space-y-2 max-md:px-4">
     {data.items.map((item: ItemForBuy) => (
  <BoxProductList item={item} key={item.id} id={data.id} />
))}
      </div>
    </div>
  );
};

export default Page;
