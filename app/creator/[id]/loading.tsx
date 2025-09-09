export default function Loading() {
  return (
    <div className="animate-pulse mb-[150px] max-md:mb-[78px] max-lg:mb-[100px]">
      <div className="h-[268px] bg-gray-200 max-md:h-[177px] max-lg:h-[177px]" />
      <div className="flex justify-center">
        <div className="w-[192px] h-[192px] max-md:w-[122px] max-md:h-[122px] max-lg:w-[122px] max-lg:h-[122px] rounded-full bg-gray-200 border-2 border-white -mt-24" />
      </div>
      <div className="max-md:px-4 max-lg:px-4 mt-8">
        <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto mb-4 max-md:block max-lg:block hidden" />
        <div className="grid grid-cols-2 max-md:grid-cols-1 max-lg:grid-cols-1 gap-8">
          <div>
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-full mb-2" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
          </div>
          <div className="bg-gray-100 p-4 rounded-md">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
            <div className="h-4 bg-gray-200 rounded w-full mb-2" />
            <div className="h-4 bg-gray-200 rounded w-3/4" />
          </div>
        </div>
        <div className="mt-8 grid grid-cols-4 max-md:grid-cols-1 max-lg:grid-cols-1 gap-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-64 bg-gray-200 rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}

