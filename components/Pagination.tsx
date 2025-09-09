'use client';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

interface PaginationProps {
  totalPages: number;
  maxVisiblePagesDesktop?: number;
  maxVisiblePagesMobile?: number;
  setPage: (page: number) => void;
  currentPage2?: number;
}

const Pagination: React.FC<PaginationProps> = ({
  totalPages,
  maxVisiblePagesDesktop = 5,
  maxVisiblePagesMobile = 3,
  currentPage2,
  setPage,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentPage, setCurrentPage] = useState(currentPage2 || 1);

  useEffect(() => {
    const queryPage = searchParams.get('page');
    const pageNum = Number(queryPage);
    if (queryPage && !isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
      setPage(pageNum);
    } else if (queryPage) {
      setCurrentPage(1);
      setPage(1);
      router.push('?page=1');
    }
  }, [searchParams, totalPages, setPage, router])

const goToPage = async (page: number) => {
  if (page >= 1 && page <= totalPages && page !== currentPage) {
    setCurrentPage(page);
    setPage(page);
    await router.push(`?page=${page}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};


  const getPages = (maxVisiblePages: number) => {
    const pages: (number | string)[] = [];

    // اگر تعداد صفحات کمتر یا برابر با maxVisiblePages باشد، همه صفحات را نمایش بده
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    const halfVisible = Math.floor(maxVisiblePages / 2);
    let startPage = Math.max(currentPage - halfVisible, 1);
    let endPage = Math.min(startPage + maxVisiblePages - 1, totalPages);

    // تنظیم بازه برای صفحات ابتدایی یا انتهایی
    if (currentPage <= halfVisible) {
      startPage = 1;
      endPage = maxVisiblePages;
    } else if (currentPage + halfVisible >= totalPages) {
      startPage = totalPages - maxVisiblePages + 1;
      endPage = totalPages;
    }

    // افزودن شماره صفحات
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    // افزودن صفحه اول و نقاط چین
    if (startPage > 2) {
      pages.unshift('...');
      pages.unshift(1);
    } else if (startPage === 2) {
      pages.unshift(1);
    }

    // افزودن صفحه آخر و نقاط چین
    if (endPage < totalPages - 1) {
      pages.push('...');
      pages.push(totalPages);
    } else if (endPage === totalPages - 1) {
      pages.push(totalPages);
    }

    return pages;
  };

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640;
  const pages = getPages(isMobile ? maxVisiblePagesMobile : maxVisiblePagesDesktop);

  return (
    <div className="flex items-center justify-center space-x-2 mt-4">
      <button
        onClick={() => goToPage(currentPage - 1)}
        className={`py-2 px-4 ml-2 sm:px-3 sm:py-1 rounded text-customGray ${
          currentPage === 1
            ? 'bg-gray-300 cursor-not-allowed'
            : 'bg-lightBlueGray hover:bg-gray-300'
        }`}
        disabled={currentPage === 1}
      >
        <ArrowRight />
      </button>

      {pages.map((page, index) =>
        typeof page === 'number' ? (
          <button
            key={index}
            onClick={() => goToPage(page)}
            className={`px-4 py-2 sm:px-3 sm:py-1 rounded border ${
              currentPage === page
                ? 'bg-white border-aquaBlue'
                : 'bg-lightBlueGray border-transparent hover:bg-gray-300'
            }`}
          >
            {page}
          </button>
        ) : (
          <span key={index} className="px-3 py-1 sm:text-sm">
            ...
          </span>
        )
      )}

      <button
        onClick={() => goToPage(currentPage + 1)}
        className={`py-2 px-4 sm:px-3 sm:py-1 rounded text-customGray ${
          currentPage === totalPages
            ? 'bg-gray-300 cursor-not-allowed'
            : 'bg-lightBlueGray hover:bg-gray-300'
        }`}
        disabled={currentPage === totalPages}
      >
        <ArrowLeft />
      </button>
    </div>
  );
};

export default Pagination;