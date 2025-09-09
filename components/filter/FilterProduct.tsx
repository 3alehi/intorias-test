"use client";

import React, { useEffect, useRef, useState, useTransition } from "react";
import DeleteFilterParamsIcon from "../icons/DeleteFilterParamsIcon";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import DropDownFilter from "../icons/DropDownFilter";
import DropUp from "../icons/DropUp";
import { sortMap, sortOptions } from "../sortConfig";
import SortCategory from "../SortCategory";
import FiltersIcons from "../icons/FiltersIcons";
import FilterProductMobile from "./FilterProductMobile";
import { AnimatePresence } from "framer-motion";

interface FilterOption {
  id: string | number;
  title: string;
  children?: FilterOption[];
}

interface Filter {
  name: string;
  title: string;
  value: FilterOption[];
  multiple?: boolean;
}

interface Filters {
  [key: string]: string[];
}

type FilterChild = {
  id: number | string;
  title: string;
};

type FilterParent = {
  id: number | string;
  title: string;
  children?: FilterChild[];
};

type FilterItem = {
  name: string;
  value: FilterParent[];
};

export async function getFilterData(categoryId: string | number): Promise<Filter[]> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const res = await fetch(
    `${API_URL}/filters/categories/${categoryId}`,
    { next: { revalidate: 7 * 24 * 60 * 60 } }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch filters: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  
  return data.data;
}

const FilterProduct: React.FC = () => {
  const [filterData, setFilterData] = useState<Filter[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedFilters, setSelectedFilters] = useState<Filters>({});
  const [selectedSort, setSelectedSort] = useState("جدیدترین");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [showAllFiltersModal, setShowAllFiltersModal] = useState<boolean>(false);
  const [, startTransition] = useTransition();
  const [searchTerms, setSearchTerms] = useState<{ [key: string]: string }>({});
  const [showResponsiveFilter, setShowResponsiveFilter] = useState<boolean>(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const categoryId = params?.id;
  const wrapperRef = useRef<HTMLDivElement>(null);

  function findFilterTitleById(
    filterData: FilterItem[],
    key: string,
    val: string
  ): string {
    const filter = filterData.find((f) => f.name === key);
    if (!filter) return val;

    const foundParent = filter.value.find((v) => String(v.id) === val);
    if (foundParent) return foundParent.title;

    for (const parent of filter.value) {
      if (parent.children) {
        const foundChild = parent.children.find((child) => String(child.id) === val);
        if (foundChild) return foundChild.title;
      }
    }

    return val;
  }

  useEffect(() => {
    if (!categoryId) return;

    const fetchData = async () => {
      try {
        setIsLoading(true);
        const result = await getFilterData(categoryId as string);
        setFilterData(result);
        
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [categoryId]);

  useEffect(() => {
    if (filterData.length === 0) return;

    const filtersFromURL: Filters = {};
    filterData.forEach((filter) => {
      const raw = searchParams.get(filter.name);
      if (raw) filtersFromURL[filter.name] = raw.split(",");
    });

    const sort = searchParams.get("sort");
    if (sort && Object.values(sortMap).includes(sort)) {
      const sortLabel = Object.keys(sortMap).find((key) => sortMap[key] === sort);
      if (sortLabel) setSelectedSort(sortLabel);
    }

    setSelectedFilters(filtersFromURL);
  }, [filterData, searchParams]);

  const updateURLParams = (filters: Filters, sort: string) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, values]) => {
      if (values.length > 0) {
        params.set(key, values.join(","));
      }
    });
    params.set("sort", sortMap[sort] || "id");
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const getAllChildrenIds = (options: FilterOption[]): string[] => {
    const ids: string[] = [];
    options.forEach((option) => {
      ids.push(String(option.id));
      if (option.children) {
        ids.push(...getAllChildrenIds(option.children));
      }
    });
    return ids;
  };

  const toggleFilter = (filterName: string, option: string | number, options: FilterOption[] = []) => {
    const current = selectedFilters[filterName] || [];
    const optionStr = String(option);
    let updated: string[] = [];

    const findOption = (opts: FilterOption[]): FilterOption | undefined => {
      for (const opt of opts) {
        if (String(opt.id) === optionStr) return opt;
        if (opt.children) {
          const found = findOption(opt.children);
          if (found) return found;
        }
      }
      return undefined;
    };

    const selectedOption = findOption(options.length > 0 ? options : filterData.find(f => f.name === filterName)?.value || []);

    if (current.includes(optionStr)) {
      const childrenIds = selectedOption?.children ? getAllChildrenIds(selectedOption.children) : [];
      updated = current.filter((v) => v !== optionStr && !childrenIds.includes(v));

      const findParent = (opts: FilterOption[]): FilterOption | undefined => {
        for (const opt of opts) {
          if (opt.children?.some(child => String(child.id) === optionStr)) return opt;
          if (opt.children) {
            const found = findParent(opt.children);
            if (found) return found;
          }
        }
        return undefined;
      };

      const parent = findParent(filterData.find(f => f.name === filterName)?.value || []);
      if (parent) {
        updated = updated.filter((v) => v !== String(parent.id));
      }
    } else {
      updated = [...current, optionStr];
      if (selectedOption?.children) {
        const childrenIds = getAllChildrenIds(selectedOption.children);
        updated = [...new Set([...updated, ...childrenIds])];
      }

      const findParent = (opts: FilterOption[]): FilterOption | undefined => {
        for (const opt of opts) {
          if (opt.children?.some(child => String(child.id) === optionStr)) return opt;
          if (opt.children) {
            const found = findParent(opt.children);
            if (found) return found;
          }
        }
        return undefined;
      };

      const parent = findParent(filterData.find(f => f.name === filterName)?.value || []);
      if (parent) {
        const siblings = parent.children || [];
        const allSiblingsSelected = siblings.every((sibling) =>
          updated.includes(String(sibling.id))
        );
        if (allSiblingsSelected) {
          updated = [...new Set([...updated, String(parent.id)])];
        }
      }
    }

    const newFilters = {
      ...selectedFilters,
      [filterName]: updated,
    };

    startTransition(() => {
      setSelectedFilters(newFilters);
      updateURLParams(newFilters, selectedSort);
    });
  };

  const removeFilter = (filterName: string, value: string) => {
    const current = selectedFilters[filterName] || [];
    let updated = current.filter((v) => v !== value);

    const findOption = (opts: FilterOption[]): FilterOption | undefined => {
      for (const opt of opts) {
        if (String(opt.id) === value) return opt;
        if (opt.children) {
          const found = findOption(opt.children);
          if (found) return found;
        }
      }
      return undefined;
    };

    const selectedOption = findOption(filterData.find(f => f.name === filterName)?.value || []);
    if (selectedOption?.children) {
      const childrenIds = getAllChildrenIds(selectedOption.children);
      updated = updated.filter((v) => !childrenIds.includes(v));
    }

    const findParent = (opts: FilterOption[]): FilterOption | undefined => {
      for (const opt of opts) {
        if (opt.children?.some(child => String(child.id) === value)) return opt;
        if (opt.children) {
          const found = findParent(opt.children);
          if (found) return found;
        }
      }
      return undefined;
    };

    const parent = findParent(filterData.find(f => f.name === filterName)?.value || []);
    if (parent) {
      updated = updated.filter((v) => v !== String(parent.id));
    }

    const newFilters = {
      ...selectedFilters,
      [filterName]: updated,
    };

    startTransition(() => {
      setSelectedFilters(newFilters);
      updateURLParams(newFilters, selectedSort);
    });
  };

  const clearAllFilters = () => {
    startTransition(() => {
      setSelectedFilters({});
      updateURLParams({}, selectedSort);
    });
  };

  const handleConfirmFilters = (newFilters: Filters) => {
    startTransition(() => {
      setSelectedFilters(newFilters);
      updateURLParams(newFilters, selectedSort);
    });
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
      setOpenDropdown(null);
      setSearchTerms({});
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchChange = (filterName: string, value: string) => {
    setSearchTerms((prev) => ({
      ...prev,
      [filterName]: value,
    }));
  };

  const renderOptions = (options: FilterOption[], filterName: string, level: number = 0) => {
    return options
      .filter((option) =>
        searchTerms[filterName]
          ? option.title.toLowerCase().includes(searchTerms[filterName].toLowerCase())
          : true
      )
      .map((option) => (
        <React.Fragment key={option.id}>
          <label
            className={`flex items-center gap-2 cursor-pointer group ${
              level > 0 ? `pr-${level * 6}` : "pr-2"
            }`}
          >
            <span className="relative w-5 h-5">
              <input
                type="checkbox"
                name={filterName}
                checked={!!selectedFilters[filterName]?.includes(String(option.id))}
                onChange={() => toggleFilter(filterName, option.id, filterData.find(f => f.name === filterName)?.value || [])}
                className="peer opacity-0 absolute w-5 h-5 cursor-pointer"
              />
              <div className="w-5 h-5 border-2 border-gray-300 rounded-md group-hover:border-gray-400 peer-checked:border-primary peer-checked:bg-primary flex items-center justify-center transition-colors duration-150">
                <svg
                  className="w-3 h-3 text-white hidden peer-checked:block"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            </span>
            <span className="text-sm text-gray-800 truncate">{option.title}</span>
          </label>
          {option.children && option.children.length > 0 && (
            <div className="flex flex-col gap-2">
              {renderOptions(option.children, filterName, level + 1)}
            </div>
          )}
        </React.Fragment>
      ));
  };

  const renderSkeleton = () => (
    <div className="flex flex-wrap gap-5 items-center">
      {[...Array(3)].map((_, index) => (
        <div
          key={index}
          className="w-32 h-10 bg-gray-200 animate-pulse rounded-lg"
        ></div>
      ))}
    </div>
  );

  return (
    <div>
      <div
        ref={wrapperRef}
        className="w-full border text-customGray font-extralight py-4 max-md:py-2 max-md:px-0 px-6 rounded-2xl flex flex-wrap gap-4 items-center justify-between font-vazirmatn bg-white relative"
      >
        {isLoading ? (
          renderSkeleton()
        ) : (
          <>
            <div className="flex flex-wrap gap-5 items-center max-md:hidden">
              {filterData
                .slice(0, 3)
                .map((filter) =>
                  filter.value.length ? (
                    <div key={filter.name} className="relative">
                      <button
                        onClick={() =>
                          setOpenDropdown(openDropdown === filter.name ? null : filter.name)
                        }
                        className="rounded-lg bg-white w-full max-w-[200px] truncate flex items-center"
                      >
                        <p className="ml-2">
                          {openDropdown === filter.name ? <DropUp /> : <DropDownFilter />}
                        </p>
                        {filter.title}
                      </button>

                      {openDropdown === filter.name && (
                        <div className="absolute z-[1] mt-2 right-0 bg-white border rounded-lg shadow-lg p-3 w-64 flex flex-col gap-2 max-h-72 overflow-y-auto text-right scrollbar-thin scrollbar-thumb-gray-300">
                          {filter.value.length > 7 && (
                            <input
                              type="text"
                              placeholder="جستجو..."
                              value={searchTerms[filter.name] || ""}
                              onChange={(e) => handleSearchChange(filter.name, e.target.value)}
                              className="w-full px-2 py-1 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                          )}
                          {filter.name === "categories"
                            ? renderOptions(filter.value, filter.name)
                            : filter.value
                                .filter((option) =>
                                  searchTerms[filter.name]
                                    ? option.title
                                        .toLowerCase()
                                        .includes(searchTerms[filter.name].toLowerCase())
                                    : true
                                )
                                .map((option) => (
                                  <label
                                    key={option.id}
                                    className="flex items-center gap-2 cursor-pointer group pr-2"
                                  >
                                    <span className="relative w-5 h-5">
                                      <input
                                        type="checkbox"
                                        name={filter.name}
                                        checked={!!selectedFilters[filter.name]?.includes(
                                          String(option.id)
                                        )}
                                        onChange={() => toggleFilter(filter.name, option.id, filter.value)}
                                        className="peer opacity-0 absolute w-5 h-5 cursor-pointer"
                                      />
                                      <div className="w-5 h-5 border-2 border-gray-300 rounded-md group-hover:border-gray-400 peer-checked:border-primary peer-checked:bg-primary flex items-center justify-center transition-colors duration-150">
                                        <svg
                                          className="w-3 h-3 text-white hidden peer-checked:block"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="3"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        >
                                          <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                      </div>
                                    </span>
                                    <span className="text-sm text-gray-800 truncate">
                                      {option.title}
                                    </span>
                                  </label>
                                ))}
                        </div>
                      )}
                    </div>
                  ) : null
                )}
              {filterData.length > 3 && (
                <button
                  onClick={() => setShowAllFiltersModal(true)}
                  className="text-sm text-primary hover:underline"
                >
                  مشاهده همه
                </button>
              )}
            </div>
            <div
              className="px-4 max-md:flex hidden items-center"
              onClick={() => setShowResponsiveFilter(true)}
            >
              <FiltersIcons />
              <p className="text-sm font-extralight mr-2">فیلترها</p>
            </div>

            <SortCategory
              selectedSort={selectedSort}
              setSelectedSort={setSelectedSort}
              sortOptions={sortOptions}
              updateURLParams={updateURLParams}
              selectedFilters={selectedFilters}
            />
          </>
        )}
      </div>

      <div className="w-full mt-2 flex flex-wrap gap-2 px-6 text-sm text-gray-700">
        {isLoading ? (
          <div className="w-32 h-10 bg-gray-200 animate-pulse rounded-lg"></div>
        ) : (
          <>
            {Object.entries(selectedFilters).map(([key, values]) =>
              values.map((val) => {
                const filterTitle = findFilterTitleById(filterData, key, val);

                return (
                  <div
                    key={`${key}-${val}`}
                    className="px-5 py-3 max-md:hidden rounded-lg flex items-center text-customGray text-sm bg-[#F8F9FB]"
                  >
                    <span className="ml-2 cursor-pointer" onClick={() => removeFilter(key, val)}>
                      <DeleteFilterParamsIcon />
                    </span>
                    <span>{filterTitle}</span>
                  </div>
                );
              })
            )}
            {Object.values(selectedFilters).flat().length >= 2 && (
              <button
                onClick={clearAllFilters}
                className="px-5 py-3 rounded-lg flex items-center text-sm text-red-600 bg-[#F8F9FB] hover:bg-red-100 transition-colors"
              >
                حذف همه فیلترها
              </button>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {showResponsiveFilter && (
          <FilterProductMobile
            filters={filterData}
            setShow={setShowResponsiveFilter}
            selectedFilters={selectedFilters}
            onConfirm={handleConfirmFilters}
          />
        )}
        {showAllFiltersModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 max-md:hidden">
            <div className="bg-white rounded-lg w-full max-w-lg max-h-[70vh] overflow-y-auto shadow-xl">
              <FilterProductMobile
                filters={filterData}
                setShow={setShowAllFiltersModal}
                selectedFilters={selectedFilters}
                onConfirm={handleConfirmFilters}
              />
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FilterProduct;