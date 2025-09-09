import React from 'react';
import CategorySkeleton from '@/components/Skeleton/CategorySkeleton';
import CollectionSkeleton from '@/components/Skeleton/CollectionSkeleton';
import FilterSkeleton from '@/components/Skeleton/FilterSkeleton';

export default function CategoryLoading() {
  return (
    <div className="mb-20 mt-40 max-md:mt-0">
      {/* Breadcrumb Skeleton */}
      <div className="mb-6 animate-pulse">
        <div className="flex items-center space-x-2 space-x-reverse">
          <div className="w-20 h-4 bg-gray-300 rounded"></div>
          <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
          <div className="w-24 h-4 bg-gray-300 rounded"></div>
        </div>
      </div>

      {/* Categories Grid Skeleton */}
      <div className="mt-5 grid grid-cols-8 gap-2 max-md:grid-cols-2">
        {Array(8).fill(0).map((_, index) => (
          <div key={index} className="element">
            <CategorySkeleton />
          </div>
        ))}
      </div>

      {/* Show More Button Skeleton */}
      <div className="mt-6 flex justify-center">
        <div className="w-32 h-10 bg-gray-300 rounded-lg animate-pulse"></div>
      </div>

      {/* Filter Section Skeleton */}
      <div className="mt-8">
        <FilterSkeleton />
      </div>

      {/* Collections Grid Skeleton */}
      <div className="mt-8 grid grid-cols-1 gap-4">
        {Array(6).fill(0).map((_, index) => (
          <div key={index}>
            <CollectionSkeleton />
          </div>
        ))}
      </div>

      {/* Pagination Skeleton */}
      <div className="mt-8 flex justify-center">
        <div className="flex items-center space-x-2 space-x-reverse">
          <div className="w-10 h-10 bg-gray-300 rounded-lg animate-pulse"></div>
          <div className="w-10 h-10 bg-gray-300 rounded-lg animate-pulse"></div>
          <div className="w-10 h-10 bg-gray-300 rounded-lg animate-pulse"></div>
          <div className="w-10 h-10 bg-gray-300 rounded-lg animate-pulse"></div>
          <div className="w-10 h-10 bg-gray-300 rounded-lg animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}
