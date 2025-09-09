import React from "react";

const Skeleton = ({ className }: { className: string }) => (
  <div className={`bg-gray-200 animate-pulse rounded-md ${className}`} />
);

const UserInfoSkeleton = () => {
  return (
    <div className="border max-md:rounded-none rounded-2xl w-full flex-col flex items-center justify-center py-20 max-md:py-9 max-md:px-4">
      <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 w-full items-center">
        <Skeleton className="w-32 h-32 sm:w-44 sm:h-44 rounded-full invisible" />
        <div className="w-full sm:w-[413px] space-y-4">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-1/2 mx-auto mt-8" />
        </div>
      </div>
    </div>
  );
};

export default UserInfoSkeleton;
