"use client";
import { BookItem } from "@/app/publisher/[id]/page";
import Breadcrumb from "@/components/Breadcrumb";
import ColletionBox from "@/components/Collection/ColletionBox";
import SortCollection from "@/components/filter/SortCollection";
import DeleteProduct from "@/components/icons/DeleteProduct";
import Save from "@/components/icons/Save";
import Share from "@/components/icons/Share";
import Pagination from "@/components/Pagination";
import CollectionSkeleton from "@/components/Skeleton/CollectionSkeleton";
import FilterSkeleton from "@/components/Skeleton/FilterSkeleton";
import HeaderCollectionSkeleton from "@/components/Skeleton/HeaderCollectionSkeleton";
import Tooltip from "@/components/Tooltip";
import { likeCollection } from "@/utils/api/addLike";
import { unlikeCollection } from "@/utils/api/deleteLike";
import { fetchBooks } from "@/utils/api/getBookCollection";
import { getProfileCollections } from "@/utils/api/getCollection";
import { getCollectionById } from "@/utils/api/getColletion";
import { getTokenFromCookie } from "@/utils/helper/getCooki";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

const Page: React.FC = () => {
  const { id } = useParams();
  const [save, setSave] = useState<boolean>(false);
  const [like, setLike] = useState<boolean>(false);
  const [unlike, setUnLike] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const { data, isLoading } = useQuery({
    queryKey: ["collection", id],
    queryFn: () => getCollectionById(id as string),
  });
  const hasToken = getTokenFromCookie();
  const rout = useRouter();
  const shareBtnRef = useRef<HTMLParagraphElement>(null);
  const desktopActionBtnRef = useRef<HTMLButtonElement>(null);
  const mobileActionBtnRef = useRef<HTMLButtonElement>(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipMessage, setTooltipMessage] = useState<string>("");
  const [tooltipAnchorEl, setTooltipAnchorEl] = useState<HTMLElement | null>(null);
  const {
    data: allData,
    isLoading: isLoadingAll,
    refetch: refetchAllData,
  } = useQuery({
    queryKey: ["collection"],
    queryFn: getProfileCollections,
  });
const searchParams = useSearchParams();
const sort = searchParams.get("sort") || "-id"; 

const { data: bookData, isLoading: isLoadingBook } = useQuery({
    queryKey: ["book", id, page ,sort],
    queryFn: () => fetchBooks(id as string, page , sort),
  });

  useEffect(() => {
    if (hasToken) {
      if (!isLoadingAll && allData?.data) {
        const check = allData.data.find(
          (item: { id: string }) => item.id == id
        );
        setSave(!!check);
      }
    }
  }, [allData, id, isLoadingAll, hasToken]);

  const handelCopy = () => {
    if (typeof navigator === 'undefined') return;
    const textToCopy = typeof window !== 'undefined' ? window.location.href : '';
    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        setTooltipMessage("لینک کپی شد");
        setTooltipAnchorEl(shareBtnRef.current);
        setShowTooltip(true);
      })
    
  };

  if (isLoading || isLoadingAll) {
    return (
      <div className="pb-5">
        <HeaderCollectionSkeleton />

        <FilterSkeleton />

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:px-5">
          {new Array(11).fill(1).map((_, index) => (
            <CollectionSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  return (
<>
   <div className="px-4 md:px-0">
   <Breadcrumb
        items={[
          { label: "لیست ها", href: "/collections/list" },
          { label: data?.data.title, href: "" },
        ]}
      />
   </div>
      <div
        className="w-full mt-3 max-md:rounded-none rounded-3xl h-[268px] border-b-[3px]  max-md:h-[171px] border-turquoise flex flex-col justify-between relative bg-cover bg-center"
        style={{
          backgroundImage: `url(${data?.data.media_files[1]?.main_link || '/BannerList.png'})`
        }}
      >
        <div className="w-full flex justify-end px-5 py-4">
          <p
            className="py-3 px-5 bg-lightBlueGray border-2 border-white b w-fit rounded-lg cursor-pointer"
            onClick={handelCopy}
            ref={shareBtnRef}
          >
            <Share />
          </p>
        </div>

        <div className="pl-5z pr-5 md:pl-36 md:pr-[360px] pb-8 flex flex-col md:flex-row justify-between items-center max-md:hidden">
          <p className="text-2xl md:text-4xl font-black text-white text-center md:text-left">
            {data?.data.title}
          </p>
          <div className="z-10">
            {!save ? (
              <button
                ref={desktopActionBtnRef}
                onClick={() => {
                  if (hasToken) {
                    setLike(true);
                    likeCollection(id as string)
                      .then(() => {
                        refetchAllData();
                        setSave(true);
                        setTooltipMessage("به لیست‌های ذخیره‌شده افزوده شد");
                        setTooltipAnchorEl(desktopActionBtnRef.current);
                        setShowTooltip(true);
                      })
                      .finally(() => {
                        setLike(false);
                      });
                  } else {
                    rout.push("/login");
                  }
                }}
                disabled={like}
                className={`text-turquoise border font-medium border-lightGrayBlue rounded-lg py-3 px-10 md:px-16 flex items-center bg-white ${
                  like ? " cursor-not-allowed" : ""
                }`}
              >
                {like ? (
                  <div className="w-5 h-5 ml-2 border-4 border-t-4 border-gray-200 border-solid rounded-full animate-spin border-t-turquoise"></div>
                ) : (
                  <span className="pl-2">
                    <Save />
                  </span>
                )}
                ذخیره
              </button>
            ) : (
              <button
                ref={desktopActionBtnRef}
                onClick={() => {
                  if (hasToken) {
                    setUnLike(true);
                    unlikeCollection(id as string)
                      .then(() => {
                        if (hasToken) {
                          refetchAllData();
                          setSave(false);
                          setTooltipMessage("از لیست‌های ذخیره‌شده حذف شد");
                          setTooltipAnchorEl(desktopActionBtnRef.current);
                          setShowTooltip(true);
                        }
                      })
                      .catch(() => {
                      })
                      .finally(() => {
                        setUnLike(false);
                      });
                  } else {
                    rout.push("/login");
                  }
                }}
                disabled={unlike}
                className={`text-turquoise border font-medium border-lightGrayBlue rounded-lg py-3 px-10 md:px-16 flex items-center bg-white ${
                  unlike ? "cursor-not-allowed" : ""
                }`}
              >
                {unlike ? (
                  <div className="w-5 h-5 ml-2 border-4 border-t-4 border-gray-200 border-solid rounded-full animate-spin border-t-turquoise"></div>
                ) : (
                  <span className="pl-2">
                    <DeleteProduct />
                  </span>
                )}
                حذف
              </button>
            )}
          </div>
        </div>
        <div className="absolute bottom-[-60px] md:bottom-[-100px] right-0 md:right-0 pr-5 md:pr-36 flex md:block justify-center w-full">
          <div className="w-[120px] h-[120px] md:w-[192px] md:h-[192px] rounded-full overflow-hidden border-white border-[3px]">
          <Image
  src={data?.data.media_files?.[0]?.conversion_links?.thumbnail_192_192 || '/logo.svg'}
  alt="logo"
  width={192}
  height={192}
  className="w-full object-cover h-full rounded-full"
/>          </div>
        </div>
      </div>
      <div className="pb-5 max-md:px-4">

      <div
        className="pr-[360px] text-customGray text-base md:text-lg font-extralight mt-3 max-md:hidden"
        dangerouslySetInnerHTML={{ __html: data?.data.description }}
      />
      <div className="pl-5 pr-5 hidden max-md:flex md:pl-36 md:pr-[360px] pb-8  flex-col md:flex-row justify-between items-center max-md: mt-16">
        <p className="text-2xl max-md:text-xl max-md:font-black font-black text-customGray text-center md:text-left">
          {data?.data.title}
        </p>
        <div className="mt-3 hidden max-md:block">
          {!save ? (
            <button
              ref={mobileActionBtnRef}
              onClick={() => {
                setLike(true);
                likeCollection(id as string)
                  .then(() => {
                    refetchAllData();
                    setSave(true);
                    setTooltipMessage("به لیست‌های ذخیره‌شده افزوده شد");
                    setTooltipAnchorEl(mobileActionBtnRef.current);
                    setShowTooltip(true);
                  })
                  .finally(() => {
                    setLike(false);
                  });
              }}
              disabled={like}
              className={`text-turquoise border font-medium border-lightGrayBlue rounded-lg py-3 px-10 md:px-16 flex items-center bg-white ${
                like ? " cursor-not-allowed" : ""
              }`}
            >
              {like ? (
                <div className="w-5 h-5 ml-2 border-4 border-t-4 border-gray-200 border-solid rounded-full animate-spin border-t-turquoise"></div>
              ) : (
                <span className="pl-2">
                  <Save />
                </span>
              )}
              ذخیره
            </button>
          ) : (
            <button
              ref={mobileActionBtnRef}
              onClick={() => {
                setUnLike(true);
                unlikeCollection(id as string)
                  .then(() => {
                    refetchAllData();
                    setSave(false);
                    setTooltipMessage("از لیست‌های ذخیره‌شده حذف شد");
                    setTooltipAnchorEl(mobileActionBtnRef.current);
                    setShowTooltip(true);
                  })
               
                  .finally(() => {
                    setUnLike(false);
                  });
              }}
              disabled={unlike}
              className={`text-turquoise border font-medium border-lightGrayBlue  rounded-lg py-3 px-10 md:px-16 flex items-center bg-white ${
                unlike ? "cursor-not-allowed" : ""
              }`}
            >
              {unlike ? (
                <div className="w-5 h-5 ml-2 border-4 border-t-4 border-gray-200 border-solid rounded-full animate-spin border-t-turquoise"></div>
              ) : (
                <span className="pl-2">
                  <DeleteProduct />
                </span>
              )}
              حذف
            </button>
          )}
        </div>
      </div>
      <div
        className="md:px-5  text-customGray text-base md:text-lg font-extralight mt-3  hidden text-justify"
        dangerouslySetInnerHTML={{ __html: data?.data.description }}
      />

      <div className="mt-24  w-full max-md:mt-6">
        <SortCollection/>
      </div>
       <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:px-5">
      {isLoadingBook ? (
        // اسکلتون فقط برای محصولات
        new Array(11).fill(1).map((_, index) => (
          <CollectionSkeleton key={index} />
        ))
      ) : (
        bookData?.data?.map((item: BookItem, _: number) => (
          <ColletionBox
            counter={_}
            key={_}
            id={item.id}
            src={item.media_files}
            title={item.title}
            main_price_formatted={item.main_price_formatted}
            price_formatted={item.price_formatted}
            price={item.price}
            main_price={item.main_price}
            page={page}
          />
        ))
      )}
    </div>
    {showTooltip && tooltipAnchorEl && (
      <Tooltip
        message={tooltipMessage}
        onClose={() => setShowTooltip(false)}
        anchorEl={tooltipAnchorEl}
      />
    )}
      <div className="my-[119px]">
        {bookData && bookData.meta && bookData.meta.last_page > 1 && (
          <Pagination
            totalPages={bookData.meta.last_page}
            currentPage2={bookData.meta.current_page}
            setPage={setPage}
          />
        )}
      </div>
    </div>
</>      

  );
};

export default Page;