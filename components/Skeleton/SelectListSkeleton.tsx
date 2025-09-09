import React from "react";

const SelectListSkeleton = () => {
  return (
    <>
      {[...Array(4)].map((_, i) => (
        <div
        dir="rtl"
          key={i}
          className="p-2 border border-lightGrayBlue rounded-lg flex items-stretch gap-2 animate-pulse"
        >
          <div className="w-[80px] h-[80px] bg-gray-200 rounded-lg" />
          <div className="flex-1 flex flex-col justify-around space-y-2 py-2">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
          </div>
        </div>
      ))}
    </>
  );
};

export default SelectListSkeleton;
