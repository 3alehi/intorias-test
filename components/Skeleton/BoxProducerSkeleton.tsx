import React from "react";

export default function BoxProducerSkeleton() {
  return (
    <div className="relative border px-5 rounded-lg shadow-sm animate-pulse">
      <div className="absolute top-2 left-2 w-5 h-5 bg-gray-300 rounded-full" />

      <div className="w-full flex flex-col items-center justify-center mt-7 max-md:mt-5">
        <div className="w-[128px] h-[128px] max-md:w-[98px] max-md:h-[98px] rounded-full bg-gray-300 border-8 border-light-gray" />
        <div className="mt-3 h-5 w-24 bg-gray-300 rounded" />
        <div className="w-full flex justify-between my-3 text-sm">
          <div className="w-16 h-4 bg-gray-300 rounded" />
          <div className="w-12 h-4 bg-gray-300 rounded" />
        </div>
      </div>
    </div>
  );
}
