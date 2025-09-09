import React from "react";

const FaivoriteBoxSkeleton: React.FC = () => {
  return (
    <div className="w-full border px-4 py-4 bg-lightBlueGray rounded-md animate-pulse">
      <div className="flex">
        <div className="w-36 h-48 max-md:h-[113px] max-md:w-[113px] bg-gray-300 rounded" />

        <div className="w-full flex justify-between px-6">
          <div className="flex flex-col gap-3 w-full">
            <div className="w-3/4 h-6 bg-gray-300 rounded" />
            <div className="w-1/2 h-4 bg-gray-300 rounded" />
            <div className="w-1/3 h-4 bg-gray-300 rounded" />
            <div className="w-1/4 h-4 bg-gray-300 rounded invisible" />
            <div className="w-1/2 h-5 bg-gray-300 rounded" />
          </div>

          <div className="flex flex-col justify-center gap-2 ml-5 max-md:hidden">
            <div className="w-28 h-9 bg-gray-300 rounded" />
            <div className="w-28 h-9 bg-gray-300 rounded" />
          </div>
        </div>
      </div>

      <div className="mt-14 ml-5 hidden max-md:flex gap-4 w-full">
        <div className="w-full h-9 bg-gray-300 rounded" />
        <div className="w-full h-9 bg-gray-300 rounded" />
      </div>
    </div>
  );
};

export default FaivoriteBoxSkeleton;
