"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { sortMap, sortOptions } from "../sortConfig";
import SortCategory from "../SortCategory";

const FilterProductSortOnly: React.FC = () => {
  const [selectedSort, setSelectedSort] = useState("جدیدترین");
  const router = useRouter();

  const updateURLParams = (filters: FiltersType = {}, sort: string) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach(v => params.append(key, v));
      } else if (value !== undefined && value !== null && value !== "") {
        params.set(key, String(value));
      }
    });

    params.set("sort", sortMap[sort] || "id");

    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const handleSortChange = (sort: string) => {
    setSelectedSort(sort);
    updateURLParams({}, sort);
  };

  return (
 <div className="w-full flex justify-end">
     <div className="w-fit border text-customGray  font-extralight py-4 max-md:py-2 max-md:px-0 px-6 rounded-2xl flex flex-wrap gap-4 items-center justify-end font-vazirmatn bg-white relative">

<SortCategory
  selectedSort={selectedSort}
  setSelectedSort={handleSortChange}
  sortOptions={sortOptions}
  updateURLParams={updateURLParams}
  selectedFilters={{}}
/>
</div>
 </div>
  );
};

export default FilterProductSortOnly;
