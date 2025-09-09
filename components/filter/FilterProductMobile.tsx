import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Close from '../icons/Close';
import { ArrowDown, ArrowUp } from 'lucide-react';

type FilterOption = {
  id: string | number;
  title: string;
  children?: FilterOption[];
};

type Filter = {
  name: string;
  title: string;
  value: FilterOption[];
  multiple?: boolean;
};

type Filters = {
  [key: string]: string[];
};

type FilterProductMobileProps = {
  setShow: (value: boolean) => void;
  filters: Filter[];
  selectedFilters: Filters;
  onConfirm: (filters: Filters) => void;
};

export default function FilterProductMobile({
  setShow,
  filters,
  selectedFilters,
  onConfirm,
}: FilterProductMobileProps) {
  const [openSections, setOpenSections] = useState<{ [key: string]: boolean }>({});
  const [localFilters, setLocalFilters] = useState<Filters>(selectedFilters);
  const modalRef = useRef<HTMLDivElement>(null);

  // Sync localFilters with selectedFilters when modal opens
  useEffect(() => {
    setLocalFilters(selectedFilters);
  }, [selectedFilters]);

  // Disable background scrolling when the modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Handle click outside to close modal on desktop
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (window.innerWidth >= 640 && modalRef.current && !modalRef.current.contains(event.target as Node)) {
        setShow(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [setShow]);

  // Check if localFilters is unchanged compared to selectedFilters
  const isConfirmDisabled = () => {
    return Object.keys(localFilters).every((key) => {
      const local = localFilters[key] || [];
      const selected = selectedFilters[key] || [];
      return (
        local.length === selected.length &&
        local.every((value) => selected.includes(value)) &&
        selected.every((value) => local.includes(value))
      );
    });
  };

  const toggleSection = (filterName: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [filterName]: !prev[filterName],
    }));
  };

 const toggleFilter = (filterName: string, optionId: string | number) => {
  const current = localFilters[filterName] || [];
  const optionIdStr = String(optionId);

  // پیدا کردن فیلتر مربوطه
  const filter = filters.find((f) => f.name === filterName);
  if (!filter) return;

  // تابع کمکی برای پیدا کردن گزینه به وسیله id به شکل بازگشتی
  const findOptionById = (options: FilterOption[], id: string): FilterOption | null => {
    for (const opt of options) {
      if (String(opt.id) === id) return opt;
      if (opt.children) {
        const found = findOptionById(opt.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  // پیدا کردن گزینه مورد نظر (والد یا فرزند)
  const option = findOptionById(filter.value, optionIdStr);
  if (!option) return;

  let updated = [...current];

  if (updated.includes(optionIdStr)) {
    // دی‌سلکت کردن

    if (option.children && option.children.length > 0) {
      // اگر والد است، حذف والد و همه فرزندان
      const childrenIds = option.children.flatMap((child) => {
        // شامل خودش و بچه‌هاش (بازگشتی)
        const getAllChildIds = (opt: FilterOption): string[] => {
          let ids = [String(opt.id)];
          if (opt.children) {
            opt.children.forEach((c) => {
              ids = ids.concat(getAllChildIds(c));
            });
          }
          return ids;
        };
        return getAllChildIds(child);
      });
      // حذف والد و همه فرزندان
      updated = updated.filter((v) => v !== optionIdStr && !childrenIds.includes(v));
    } else {
      // اگر فرزند است، حذف خودش
      updated = updated.filter((v) => v !== optionIdStr);
    }
  } else {
    // سلکت کردن

    if (option.children && option.children.length > 0) {
      // والد و همه فرزندان را اضافه کن (بازگشتی)
      const getAllChildIds = (opt: FilterOption): string[] => {
        let ids = [String(opt.id)];
        if (opt.children) {
          opt.children.forEach((c) => {
            ids = ids.concat(getAllChildIds(c));
          });
        }
        return ids;
      };
      const allIds = getAllChildIds(option);
      updated = Array.from(new Set([...updated, ...allIds]));
    } else {
      // فقط خودش اضافه شود
      updated.push(optionIdStr);
    }
  }

  // به‌روزرسانی والد ها بر اساس وضعیت فرزندان:
  // هر والد چک شود اگر همه فرزندان انتخاب بودند، والد اضافه شود، اگر یکی از فرزندان حذف بود، والد حذف شود.

  const updateParents = (options: FilterOption[]) => {
    options.forEach((opt) => {
      if (opt.children && opt.children.length > 0) {
        // همه فرزندان چک شوند
        const allChildrenSelected = opt.children.every((child) =>
          updated.includes(String(child.id))
        );

        const parentSelected = updated.includes(String(opt.id));

        if (allChildrenSelected && !parentSelected) {
          updated.push(String(opt.id));
        }

        if (!allChildrenSelected && parentSelected) {
          updated = updated.filter((v) => v !== String(opt.id));
        }

        // بازگشتی برای والدین بالاتر
        updateParents(opt.children);
      }
    });
  };

  updateParents(filter.value);

  setLocalFilters((prev) => ({
    ...prev,
    [filterName]: updated,
  }));
};


  const handleConfirm = () => {
    onConfirm(localFilters);
    setShow(false);
  };

  const handleCancel = () => {
    setShow(false);
  };

  // Recursive function to render filter options with children
  const renderOptions = (options: FilterOption[], filterName: string, level: number = 0) => {
    return options.map((option) => (
      <React.Fragment key={option.id}>
        <label
          className={`flex items-center gap-2 ${level > 0 ? `pr-${level * 6 + 4}` : ''}`}
        >
          <input
            type="checkbox"
            name={filterName}
            value={option.id}
            checked={localFilters[filterName]?.includes(String(option.id)) || false}
            onChange={() => toggleFilter(filterName, option.id)}
                            className="peer accent-primary opacity-0 absolute w-5 h-5 cursor-pointer"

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
          <span className="text-xl font-light text-[#262626]">{option.title}</span>
        </label>
        {option.children && option.children.length > 0 && (
          <div className="flex flex-col gap-2">
            {renderOptions(option.children, filterName, level + 1)}
          </div>
        )}
      </React.Fragment>
    ));
  };

  return (
    <motion.div
      ref={modalRef}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed inset-0 sm:w-[400px] z-50 bg-white overflow-y-auto flex flex-col"
    >
      <div className="flex-1 px-3 py-9">
        <div className="w-full flex justify-end" onClick={handleCancel}>
          <Close />
        </div>

        <div className="mt-6 flex flex-col gap-6">
          {filters
            .filter((filter) => filter.value.length > 0)
            .map((filter) => (
              <div key={filter.name}>
                <motion.button
                  className="w-full text-right font-bold mb-2 flex justify-between items-center"
                  style={{ paddingBottom: '23px' }}
                  onClick={() => toggleSection(filter.name)}
                  animate={{
                    borderBottomWidth: openSections[filter.name] ? 0 : 1,
                    borderBottomColor: openSections[filter.name] ? 'transparent' : '#E6E6E6',
                  }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                >
                  <span className="text-[#262626] font-light text-xl">{filter.title}</span>
                  <span className="text-sm">
                    {openSections[filter.name] ? <ArrowUp /> : <ArrowDown />}
                  </span>
                </motion.button>

                <AnimatePresence initial={false}>
                  {openSections[filter.name] && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden pl-4 border-b border-[#E6E6E6]"
                      style={{ paddingBottom: '23px' }}
                    >
                      <div className="flex flex-col gap-2">
                        {renderOptions(filter.value, filter.name)}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
        </div>
      </div>

      <div className="sticky bottom-0 bg-white px-3 py-4 border-t border-[#E6E6E6] flex justify-between gap-4">
        <button
          onClick={handleCancel}
          className="flex-1 py-2 px-4 border border-CloudGray text-customGray bg-light-gray rounded-lg font-medium"
        >
          انصراف
        </button>
        <button
          onClick={handleConfirm}
          disabled={isConfirmDisabled()}
          className={`flex-1 py-2 px-4 rounded-lg font-medium border border-customRed ${
            isConfirmDisabled()
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed border-gray-400'
              : 'bg-light-gray text-customRed'
          }`}
        >
          تایید
        </button>
      </div>
    </motion.div>
  );
}