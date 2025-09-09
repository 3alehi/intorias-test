import React from "react";
import CollectionSkeleton from "./CollectionSkeleton";

export default function ProductSkeleton() {
  return (
    <>
      {/* Desktop */}
      <div className="max-md:hidden mb-11 mt-16">
        <p className="mt-11 text-4xl font-bold text-customGray">
          <span className="block w-3/4 h-6 bg-gray-300 rounded-md animate-pulse"></span>
        </p>

        <div className="flex justify-between gap-12 max-lg:gap-6 mt-5">
          {/* Left: Gallery + actions */}
          <div className="order-2 w-full text-center">
            <div className="lg:grid lg:grid-cols-[auto_98px] gap-5">
              {/* Main image */}
              <div className="border border-lightGrayBlue rounded-lg overflow-hidden">
                <div className="h-[548px] w-full bg-gray-200 animate-pulse"></div>
              </div>
              {/* Thumbs */}
              <div className="hidden lg:flex gap-3 flex-col">
                {[1, 2, 3].map((_, index) => (
                  <div
                    key={`side-image-${index}`}
                    className="h-[85px] w-[85px] border border-lightGrayBlue rounded-2xl bg-gray-200 animate-pulse"
                  ></div>
                ))}
              </div>
            </div>

            {/* share/save row */}
          
          </div>

          {/* Right: Info + price + add to cart */}
          <div className="order-1 w-full px-4">
            <div className="h-5 bg-gray-300 animate-pulse w-1/3"></div>
            <div className="grid grid-cols-1 gap-3 text-customGray mt-6">
              {[...Array(3)].map((_, index) => (
                <div key={`info-${index}`} className="flex items-center gap-3">
                  <div className="h-4 bg-gray-300 animate-pulse w-1/3"></div>
                  <div className="h-[1px] bg-lightGrayBlue flex-1"></div>
                  <div className="h-4 bg-gray-300 animate-pulse w-1/4"></div>
                </div>
              ))}
              <div className="h-4 bg-gray-300 animate-pulse w-24 mt-2"></div>
            </div>

            {/* Summary heading */}
            <div className="mt-10">
              <div className="h-5 bg-gray-300 animate-pulse w-32 mb-3"></div>
              <div className="h-4 bg-gray-300 animate-pulse w-full mb-2"></div>
              <div className="h-4 bg-gray-300 animate-pulse w-5/6"></div>
            </div>

            {/* Price box */}
            <div className="w-full mt-6 p-4 border border-lightGrayBlue rounded-lg">
              <div className="w-full flex justify-between text-customGray font-light">
                <div className="h-5 bg-gray-300 animate-pulse w-20"></div>
                <div className="flex items-center gap-2">
                  <div className="h-5 bg-gray-300 animate-pulse w-28"></div>
                  <div className="h-4 bg-gray-300 animate-pulse w-10"></div>
                </div>
              </div>
              <div className="w-full flex justify-between items-center mt-4">
                <div className="h-5 bg-gray-300 animate-pulse w-24"></div>
                <div className="h-7 bg-gray-300 animate-pulse w-32 rounded"></div>
              </div>
            </div>

            {/* Add to cart / counter */}
            <div className="w-full flex justify-end mt-6">
              <div className="flex justify-between items-center border border-lightGrayBlue rounded-full py-2 px-8 min-w-[320px]">
                <div className="flex items-center font-light w-28 h-12 justify-between">
                  <div className="h-6 w-6 rounded-full bg-gray-300 animate-pulse"></div>
                  <div className="text-2xl w-8 flex items-center justify-center">
                    <div className="h-5 w-8 bg-gray-300 animate-pulse rounded"></div>
                  </div>
                  <div className="h-6 w-6 rounded-full bg-gray-300 animate-pulse"></div>
                </div>
                <div className="mr-8 text-sm text-customGray text-center">
                  <div className="h-4 w-24 bg-gray-300 animate-pulse mb-2"></div>
                  <div className="h-4 w-28 bg-gray-300 animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related slider */}
        <div className="mt-16">
          <div className="flex justify-between items-center">
            <p className="text-customGray font-bold text-2xl">
              <span className="block w-48 h-6 bg-gray-300 rounded-md animate-pulse"></span>
            </p>
            <div className="flex gap-3">
              <p className="py-1 px-4 border border-lightGrayBlue rounded-2xl opacity-50">
                <span className="block h-6 w-6 bg-gray-300 animate-pulse"></span>
              </p>
              <p className="py-1 px-4 border border-lightGrayBlue rounded-2xl opacity-50">
                <span className="block h-6 w-6 bg-gray-300 animate-pulse"></span>
              </p>
            </div>
          </div>
          <div className="mt-7 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, index) => (
              <CollectionSkeleton key={`related-${index}`} />
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="flex mt-10 justify-between gap-10 lg:gap-20">
          <div className="w-full lg:w-[746px]">
            <p className="text-customGray text-2xl font-bold">
              <span className="block w-40 h-6 bg-gray-300 rounded-md animate-pulse"></span>
            </p>
            <div className="text-justify leading-9 text-base lg:text-lg text-customGray font-extralight mt-4">
              <div className="h-6 bg-gray-300 animate-pulse mb-4"></div>
              <div className="h-6 bg-gray-300 animate-pulse mb-4"></div>
              <div className="h-6 bg-gray-300 animate-pulse mb-4"></div>
            </div>
          </div>
        </div>

        {/* Comments skeleton */}
        <div className="mt-14">
          <div className="w-full flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <p className="text-xl sm:text-2xl font-semibold text-aquaBlue">
              <span className="block h-6 w-40 bg-gray-300 rounded-md animate-pulse"></span>
            </p>
            <p className="text-customGray text-sm font-light">
              <span className="block h-4 w-64 bg-gray-200 rounded animate-pulse"></span>
            </p>
          </div>
          <hr className="mt-6" />
          <div className="mt-10 flex justify-between">
            <div>
              <div className="h-5 w-48 bg-gray-300 rounded animate-pulse"></div>
            </div>
            <div className="h-5 w-20 bg-gray-300 rounded animate-pulse"></div>
          </div>

          <div className="mt-10">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(4)].map((_, idx) => (
                <div key={`comment-skel-${idx}`} className="border border-lightGrayBlue rounded-lg p-4 bg-white">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse"></div>
                    <div className="h-4 w-24 bg-gray-300 rounded animate-pulse"></div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 w-full bg-gray-200 animate-pulse"></div>
                    <div className="h-3 w-5/6 bg-gray-200 animate-pulse"></div>
                    <div className="h-3 w-3/4 bg-gray-200 animate-pulse"></div>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="h-3 w-16 bg-gray-200 animate-pulse"></div>
                    <div className="flex gap-1">
                      {[...Array(5)].map((__, s) => (
                        <div key={s} className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex w-full justify-end mt-6">
              <div className="border rounded-lg py-1 px-3 w-48 h-8 bg-gray-200 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Upsell slider */}
        <div className="mt-16">
          <div className="flex justify-between items-center">
            <p className="text-customGray font-bold text-2xl">
              <span className="block w-56 h-6 bg-gray-300 rounded-md animate-pulse"></span>
            </p>
            <div className="flex gap-3">
              <p className="py-1 px-4 border border-lightGrayBlue rounded-2xl opacity-50">
                <span className="block h-6 w-6 bg-gray-300 animate-pulse"></span>
              </p>
              <p className="py-1 px-4 border border-lightGrayBlue rounded-2xl opacity-50">
                <span className="block h-6 w-6 bg-gray-300 animate-pulse"></span>
              </p>
            </div>
          </div>
          <div className="mt-7 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, index) => (
              <CollectionSkeleton key={`upsell-${index}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Mobile */}
      <div className="px-4 sm:px-5 mb-24 md:hidden overflow-hidden">
        <p className="mt-6 text-lg font-bold text-customGray">
          <span className="block w-3/4 h-5 bg-gray-300 rounded-md animate-pulse"></span>
        </p>

        {/* Gallery */}
        <div className="mt-5">
          <div className="grid grid-cols-1 gap-5">
            <div className="border border-lightGrayBlue rounded-lg overflow-hidden">
              <div className="h-[360px] w-full bg-gray-200 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Info + price */}
        <div className="mt-6">
          <div className="h-4 bg-gray-300 animate-pulse w-1/2 mb-3"></div>
          <div className="space-y-2">
            {[...Array(3)].map((_, index) => (
              <div key={`m-info-${index}`} className="flex items-center gap-2">
                <div className="h-3 bg-gray-300 animate-pulse w-1/3"></div>
                <div className="h-[1px] bg-lightGrayBlue flex-1"></div>
                <div className="h-3 bg-gray-300 animate-pulse w-1/4"></div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-3 border border-lightGrayBlue rounded-lg">
            <div className="flex items-center justify-between">
              <div className="h-4 bg-gray-300 animate-pulse w-24"></div>
              <div className="h-5 bg-gray-300 animate-pulse w-28"></div>
            </div>
          </div>
        </div>

        {/* Sticky bottom add to cart bar */}
        <div className="fixed bottom-0 left-0 right-0 z-[66]">
          <div className="px-3 py-2 shadow-lg w-full bg-light-gray grid grid-cols-2 items-center">
            <div className="flex items-center justify-center">
              <div className="flex justify-between border border-lightGrayBlue rounded-full py-2 px-4 text-customGray w-full min-h-[50px] items-center max-w-[320px]">
                <div className="text-xl">
                  <div className="h-6 w-6 rounded-full bg-gray-300 animate-pulse"></div>
                </div>
                <div className="min-w-[30px]">
                  <div className="h-4 w-8 bg-gray-300 animate-pulse rounded"></div>
                </div>
                <div className="text-xl">
                  <div className="h-6 w-6 rounded-full bg-gray-300 animate-pulse"></div>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <div className="h-3 bg-gray-300 animate-pulse w-24 mb-2"></div>
              <div className="h-4 bg-gray-300 animate-pulse w-28"></div>
            </div>
          </div>
        </div>

        {/* Related mobile */}
        <div className="mt-8">
          <div className="flex justify-between items-center">
            <p className="text-customGray font-bold text-base">
              <span className="block w-40 h-5 bg-gray-300 rounded-md animate-pulse"></span>
            </p>
            <div className="flex gap-3">
              <p className="py-1 px-3 border border-lightGrayBlue rounded-xl opacity-50">
                <span className="block h-5 w-5 bg-gray-300 animate-pulse"></span>
              </p>
              <p className="py-1 px-3 border border-lightGrayBlue rounded-xl opacity-50">
                <span className="block h-5 w-5 bg-gray-300 animate-pulse"></span>
              </p>
            </div>
          </div>
          {/* Horizontal scroll to mimic 2.5 slides per view with BoxProduct-like cards */}
          <div className="mt-5 overflow-x-auto no-scrollbar [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex gap-3 pr-2">
              {[...Array(8)].map((_, index) => (
                <div
                  key={`m-related-${index}`}
                  className="min-w-[148px] max-w-[148px] sm:min-w-[156px] sm:max-w-[156px]"
                >
                  <div className="border border-lightGrayBlue rounded-lg bg-white py-1 px-4">
                    <div className="w-full flex justify-center">
                      <div className="h-[126px] w-[126px] sm:h-[133px] sm:w-[133px] bg-gray-200 animate-pulse rounded"></div>
                    </div>
                    <div className="mt-2">
                      <div className="h-3 bg-gray-300 animate-pulse w-full mb-1"></div>
                      <div className="h-3 bg-gray-300 animate-pulse w-5/6"></div>
                      <div className="flex justify-between items-center mt-2">
                        <div className="h-3 w-10 bg-gray-300 animate-pulse"></div>
                        <div className="h-3 w-12 bg-gray-300 animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Comments skeleton (mobile) */}
        <div className="mt-10">
          <div className="w-full flex flex-col gap-2">
            <div className="h-5 w-40 bg-gray-300 rounded animate-pulse"></div>
            <div className="h-3 w-64 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <hr className="mt-4" />
          <div className="mt-6 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex gap-3 pr-2">
              {[...Array(6)].map((_, idx) => (
                <div key={`m-comment-skel-${idx}`} className="min-w-[70%] max-w-[70%]">
                  <div className="border border-lightGrayBlue rounded-lg p-3 bg-white">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse"></div>
                      <div className="h-4 w-24 bg-gray-300 rounded animate-pulse"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 w-full bg-gray-200 animate-pulse"></div>
                      <div className="h-3 w-5/6 bg-gray-200 animate-pulse"></div>
                      <div className="h-3 w-3/4 bg-gray-200 animate-pulse"></div>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="h-3 w-16 bg-gray-200 animate-pulse"></div>
                      <div className="flex gap-1">
                        {[...Array(5)].map((__, s) => (
                          <div key={s} className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upsell mobile */}
        <div className="mt-8">
          <div className="flex justify-between items-center">
            <p className="text-customGray font-bold text-base">
              <span className="block w-44 h-5 bg-gray-300 rounded-md animate-pulse"></span>
            </p>
            <div className="flex gap-3">
              <p className="py-1 px-3 border border-lightGrayBlue rounded-xl opacity-50">
                <span className="block h-5 w-5 bg-gray-300 animate-pulse"></span>
              </p>
              <p className="py-1 px-3 border border-lightGrayBlue rounded-xl opacity-50">
                <span className="block h-5 w-5 bg-gray-300 animate-pulse"></span>
              </p>
            </div>
          </div>
          {/* Horizontal scroll to mimic 2.5 slides per view with BoxProduct-like cards */}
          <div className="mt-5 overflow-x-auto no-scrollbar [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex gap-3 pr-2">
              {[...Array(8)].map((_, index) => (
                <div
                  key={`m-upsell-${index}`}
                  className="min-w-[148px] max-w-[148px] sm:min-w-[156px] sm:max-w-[156px]"
                >
                  <div className="border border-lightGrayBlue rounded-lg bg-white py-1 px-4">
                    <div className="w-full flex justify-center">
                      <div className="h-[126px] w-[126px] sm:h-[133px] sm:w-[133px] bg-gray-200 animate-pulse rounded"></div>
                    </div>
                    <div className="mt-2">
                      <div className="h-3 bg-gray-300 animate-pulse w-full mb-1"></div>
                      <div className="h-3 bg-gray-300 animate-pulse w-5/6"></div>
                      <div className="flex justify-between items-center mt-2">
                        <div className="h-3 w-10 bg-gray-300 animate-pulse"></div>
                        <div className="h-3 w-12 bg-gray-300 animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
