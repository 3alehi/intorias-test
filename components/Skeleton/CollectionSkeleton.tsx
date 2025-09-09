import React from 'react';

const CollectionSkeleton: React.FC = () => {
  return (
    <div
      className="border rounded-lg border-lightGrayBlue py-1 px-4 max-md:px-1 max-md:py-3 relative max-md:grid max-md:grid-cols-[118px_auto] animate-pulse"
    >
      <div>
        <div className="w-full flex justify-center relative">
          <div className="relative aspect-square w-full max-w-[250px] max-md:max-w-[113px] bg-gray-200 rounded-md" />
          <div className="absolute top-0 right-0 p-4">
            <div className="bg-light-gray text-transparent text-2xl max-md:text-xl font-medium px-5 py-2 max-md:py-1 max-md:px-3 rounded-bl-3xl rounded-lg">
              &nbsp;
            </div>
          </div>
        </div>
      </div>

      <div className="max-md:mr-2">
        <div className="mt-1 max-md:mt-0">
          <div className="h-4 w-3/4 max-md:w-1/2 bg-gray-200 rounded-md" />
          <div className="mt-2 h-4 w-2/3 max-md:w-1/2 bg-gray-200 rounded-md" />
        </div>

        <div className="text-dark-gray text-sm font-normal invisible max-md:mt-12 max-md:text-xs max-md:font-extralight">
          مجموعه شعر
        </div>

        <div className="mt-3 font-extralight flex justify-between items-center max-md:mt-0">
          <div className="flex items-center space-x-2 space-x-reverse">
            <div className="h-4 w-4 bg-gray-200 rounded" />
            <div className="h-4 w-10 bg-gray-200 rounded" />
          </div>
          <div className="h-4 w-24 max-md:w-16 bg-gray-200 rounded" />
        </div>

        <div className="flex items-center mt-3 font-medium text-xl justify-between max-md:mt-1 mb-3 max-md:mb-0 min-h-[28px]">
          <div className="h-6 w-16 max-md:h-4 max-md:w-12 bg-gray-200 rounded" />
          <div className="h-6 w-24 max-md:h-4 max-md:w-20 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  );
};

export default CollectionSkeleton;