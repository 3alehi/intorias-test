import React from 'react';

const BoxProductListSkeleton: React.FC = () => {
  return (
    <div className="w-full border px-4 py-4 bg-lightBlueGray rounded-md animate-pulse">
      <div className="flex">
        {/* Image Placeholder */}
        <div className="w-36 h-48 max-md:h-[113px] max-md:w-[113px] bg-gray-200 rounded-md"></div>
        <div className="w-full flex justify-between">
          <div className="flex justify-between w-full">
            {/* Text Content Placeholder */}
            <div className="mr-10 flex flex-col">
              <div className="h-6 w-3/4 bg-gray-200 rounded max-md:h-4 max-md:w-full"></div>
              <div className="h-5 w-1/2 bg-gray-200 rounded mt-3 max-md:mt-1 max-md:h-4"></div>
              <div className="h-5 w-1/3 bg-gray-200 rounded mt-3 max-md:mt-1 max-md:h-4"></div>
              <div className="h-5 w-1/4 bg-gray-200 rounded mt-3 max-md:mt-1 max-md:h-4 invisible"></div>
              <div className="h-6 w-1/3 bg-gray-200 rounded mt-3 max-md:mt-1 max-md:h-4"></div>
            </div>
            {/* Buttons Placeholder (Desktop) */}
            <div className="mt-14 ml-5 flex gap-4 max-md:hidden">
              <div className="h-8 w-20 bg-gray-200 rounded"></div>
              <div className="h-8 w-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
      {/* Buttons Placeholder (Mobile) */}
      <div className="mt-14 ml-5 hidden gap-4 max-md:mt-2 max-md:flex w-full">
        <div className="h-8 w-20 bg-gray-200 rounded"></div>
        <div className="h-8 w-32 bg-gray-200 rounded"></div>
      </div>
    </div>
  );
};

export default BoxProductListSkeleton;