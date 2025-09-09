import React from 'react';

const NavbarSkeleton: React.FC = () => {
  return (
    <div className="w-full font-vazirmatn mb-[50px] max-lg:mb-0 max-md:mb-0 sticky top-0 max-md:static bg-white z-50 md:px-6 max-md:px-4 max-md:border-b max-md:border-aquaBlue max-lg:border-b max-lg:border-aquaBlue max-md:py-2">
      <div className="container mx-auto py-2 max-md:py-0 max-md:pt-3">
        <div className="flex justify-between w-full">
          <div className="flex items-center w-[60%]">
            {/* Hamburger Menu Skeleton */}
            <div className="ml-4 hidden max-md:block max-lg:block">
              <div className="w-6 h-6 bg-gray-300 rounded animate-pulse"></div>
            </div>
            
            {/* Logo Skeleton */}
            <div className="ml-10">
              <div className="w-[92px] h-[40px] max-md:w-[92px] md:w-[100px] max-md:h-9 bg-gray-300 rounded animate-pulse"></div>
            </div>
            
            {/* Search Component Skeleton */}
            <div className="ml-4">
              <div className="w-64 h-10 bg-gray-300 rounded-lg animate-pulse"></div>
            </div>
          </div>
          
          <div className="flex items-center w-[30%] justify-end">
            {/* Login/Profile Button Skeleton */}
            <div className="flex border rounded-lg py-3 px-3 max-md:px-1 max-md:py-1 items-center">
              <div className="w-5 h-5 bg-gray-300 rounded animate-pulse"></div>
              <div className="mr-4 max-md:hidden w-24 h-4 bg-gray-300 rounded animate-pulse"></div>
            </div>
            
            {/* Cart Button Skeleton */}
            <div className="mr-6 relative">
              <div className="w-6 h-6 bg-gray-300 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Category Menu Skeleton */}
      <div className="border-t border-gray-200">
        <div className="container mx-auto py-2">
          <div className="flex space-x-6 space-x-reverse">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="w-20 h-6 bg-gray-300 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NavbarSkeleton;
