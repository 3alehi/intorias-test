"use client";
import { useState, useTransition, useRef, useEffect } from "react";
import Sorting from "./icons/Sorting";

type Props = {
  selectedSort: string;
  setSelectedSort: (sort: string) => void;
  sortOptions: string[];
  updateURLParams?: (filters: FiltersType, sort: string) => void; // اختیاری
  selectedFilters?: FiltersType; // اختیاری
};

export default function SortCategory({
  selectedSort,
  setSelectedSort,
  sortOptions,
  updateURLParams,
  selectedFilters,
}: Props) {
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="px-4 py-2 bg-white flex items-center gap-2 max-md:text-sm max-md:font-extralight"
      >
        <Sorting />
        <span className="max-md:hidden">مرتب‌سازی:</span>
        {selectedSort}
      </button>

      {open && (
        <div className="absolute z-20 mt-2 right-0 max-md:-right-14 bg-white border rounded-lg shadow-lg p-3 w-52 max-md:w-44 flex flex-col gap-2">
          {sortOptions.map((option) => (
            <button
              key={option}
              onClick={() => {
                startTransition(() => {
                  setSelectedSort(option);
                  if (updateURLParams) {
                    updateURLParams(selectedFilters ?? ({} as FiltersType), option);
                  }
                  setOpen(false);
                });
              }}
              className={`text-right px-2 py-1 rounded-md transition-all max-md:text-sm ${
                selectedSort === option
                  ? "bg-gray-100 text-primary font-semibold"
                  : "hover:bg-gray-50 text-gray-700"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
