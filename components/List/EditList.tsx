"use client";
import React, { useState } from "react";
import Close from "../icons/Close";
import { Input } from "../ui/input";
import toast from "react-hot-toast";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { editList } from "@/utils/api/editList";

interface EditListProps {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  prevSet?: (value: boolean) => void;
  refetch?: () => void;
  data :{title:string , id:string};
}

const EditList: React.FC<EditListProps> = ({
  isOpen,
  setIsOpen,
  prevSet,
  refetch,
  data
}) => {
  const [isPrivate, setIsPrivate] = useState<boolean>(true);
  const [listName, setListName] = useState<string>(data.title);
  const [loading, setLoading] = useState<boolean>(false);
  const pathname = usePathname();
  const isInWishlistPage = pathname.includes("/profile/wishlists");

  if (!isOpen) return null;

  const handleEdit = async () => {
    if (!listName.trim()) return;
    setLoading(true);
  
    const dataEdit = {
      title: listName.trim(),
      is_private: isPrivate,
    };
  
    try {
      const res = await editList(dataEdit, data.id);
      if (res.success) {
        setListName("");
        setIsPrivate(true);
        setIsOpen(false);
        refetch?.();
        prevSet?.(true);
      } else {
        toast.error("خطا در ویرایش لیست");
      }
    } catch {
      toast.error("مشکلی در ویرایش لیست به وجود آمد");
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-lg p-3 w-full max-w-md relative">
        <div
          className={`flex items-center w-full ${
            !isInWishlistPage ? "flex-row-reverse justify-end" : "justify-between"
          }`}
        >
          <p className="text-xl font-light text-customGray">
            ویرایش لیست
          </p>
          <button
            className="border border-[#E8EAEE] w-[45px] h-[45px] rounded-2xl cursor-pointer flex justify-center items-center"
            onClick={() => {
              setIsOpen(false);
              if (!isInWishlistPage) prevSet?.(true);
            }}
            disabled={loading}
          >
            {isInWishlistPage ? <Close /> : <ArrowRight className="text-customGray" />}
          </button>
        </div>

        <div className="px-2">
          <div className="mt-5">
            <p className="text-customGray font-medium">ویرایش لیست </p>
            <Input
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              placeholder="نام لیست"
              className="mt-2 placeholder:text-customGray text-customGray font-light"
              disabled={loading}
            />
            <p className="text-CloudGray text-xs font-light mt-1 px-4">
              مثال: کتاب‌هایی که باید بخوانم
            </p>
          </div>

          <div className="mt-5">
            <p className="font-light text-customGray">
              محصولات این لیست برای همه نشان داده شود؟
            </p>

            <div className="mt-4">
              <div className="grid grid-cols-2 gap-2 sm:gap-4 px-2 sm:px-0 justify-evenly border rounded-lg py-2">
                <p
                  className={`cursor-pointer flex justify-center items-center text-center py-1 rounded-lg transition-all duration-300 mr-4 ${
                    isPrivate
                      ? "bg-customBlue text-aquaBlue border border-aquaBlue scale-105"
                      : "bg-white text-customGray scale-95"
                  }`}
                  onClick={() => setIsPrivate(true)}
                >
                  <span className="mr-2">خیر، فقط خودم</span>
                </p>
                <p
                  className={`cursor-pointer flex justify-center items-center text-center py-1 rounded-lg transition-all duration-300 ml-4 ${
                    !isPrivate
                      ? "bg-customBlue text-aquaBlue border border-aquaBlue scale-105"
                      : "bg-white text-customGray scale-95"
                  }`}
                  onClick={() => setIsPrivate(false)}
                >
                  <span className="mr-2">بله، همه</span>
                </p>
              </div>
              <p className="text-CloudGray text-xs font-light mt-1 px-4">
                فقط خود شما قادر خواهید بود این لیست را ببینید
              </p>
            </div>

            <div className="mt-12 w-full flex justify-end">
              <button
              onClick={handleEdit}
                disabled={!listName.trim() || loading || data.title == listName}
                className="rounded-lg bg-aquaBlue py-2 text-white px-5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "در حال ویرایش..." : " ویرایش لیست"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditList;

