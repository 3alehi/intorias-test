import React from "react";

export default function ListBoxSkeleton() {
  return (
    <div className="border border-lightGrayBlue bg-lightBlueGray rounded-2xl overflow-hidden animate-pulse">
      <div className="py-3 px-4 w-full flex justify-between items-center">
        <div className="flex flex-col gap-2">
          <div className="w-32 h-4 bg-gray-300 rounded"></div>
        </div>
        <div className="w-[18px] h-[20px] bg-gray-300 rounded"></div>
      </div>
      <div className="flex gap-1 px-4 pb-4">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="w-[148px] h-[148px] bg-gray-300 rounded"></div>
        ))}
      </div>
    </div>
  );
}
