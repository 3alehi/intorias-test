export default function CallbackContentSkeleton() {
  return (
    <div className="max-md:px-4">
      <div className="mt-20 max-md:mt-6 w-full border rounded-2xl px-4 py-7 border-gray-200 animate-pulse">
        <div className="flex flex-col items-center">
          <div className="bg-gray-300 rounded w-[76px] h-[95px] max-md:w-[60px] max-md:h-[75px]" />
          <div className="h-5 w-48 bg-gray-300 rounded mt-4" />
          <div className="h-4 w-32 bg-gray-300 rounded mt-6" />
          <div className="pl-14 max-md:pl-0 w-full mt-6">
            <div className="w-full border bg-gray-200 rounded-2xl py-5 px-9 max-md:px-4 flex items-center gap-3">
              <div className="h-6 w-6 rounded-full bg-gray-300" />
              <div className="h-4 bg-gray-300 rounded w-full" />
            </div>
          </div>
          <div className="mt-6 h-12 w-40 max-md:w-28 bg-gray-300 rounded" />
        </div>
      </div>
      <div className="w-full border mt-7 border-gray-200 bg-gray-100 rounded-2xl py-5 px-9 max-md:px-4 flex items-center gap-3 animate-pulse">
        <div className="h-6 w-6 rounded-full bg-gray-300" />
        <div className="h-4 bg-gray-300 rounded w-full" />
      </div>
      <div className="mt-36 max-md:mt-14">
        {/* می‌تونی اسکلتون برای LastSeen هم بذاری یا خودش هندل کنه */}
        <div className="h-32 bg-gray-200 rounded animate-pulse" />
      </div>
    </div>
  );
}
