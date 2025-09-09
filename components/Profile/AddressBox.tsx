import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DropDown from "../icons/DropDown";
import { deleteAddress } from "@/utils/api/deleteAddress";
import toast from "react-hot-toast";
import DeleteAddress from "../icons/DeleteAddress";
import Link from "next/link";
import { formatPhoneNumber } from "@/utils/helper/FormatPhone";
import { useQueryClient } from "@tanstack/react-query";

interface AddressBoxProps {
  idAddress: number;
  state: string;
  city: string;
  last_name: string;
  first_name: string;
  postal_code: string;
  mobile: string;
  full_address: string;
  refetch: () => void;
}

const AddressBox: React.FC<AddressBoxProps> = ({
  idAddress,
  state,
  city,
  last_name,
  first_name,
  postal_code,
  mobile,
  full_address,
  refetch,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [shouldHide, setShouldHide] = useState(false);
  
  const handleSetDefaultAddress = () => {
    toast.success("آدرس به عنوان پیش‌فرض تنظیم شد.");
  };
  const queryClient = useQueryClient();

  const handleDeleteAddress = async () => {
    try {
      setIsDeleting(true);
      await deleteAddress(idAddress);
      // بعد از موفقیت‌آمیز بودن حذف، باکس رو مخفی کن
      setShouldHide(true);
      await queryClient.invalidateQueries({ queryKey: ["getAddress"] });
      refetch();
    } catch {
      toast.error("خطایی در حذف آدرس رخ داد.");
      setIsDeleting(false);
    }
  };

  // اگر باید مخفی بشه، کامپوننت رو رندر نکن
  if (shouldHide) {
    return null;
  }

  return (
    <div className={`pb-4 px-4 bg-light-gray border border-lightGrayBlue2 rounded-2xl relative overflow-hidden${isDeleting ? " pointer-events-none opacity-60" : ""}`}>
      {isDeleting && (
        <div className="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center z-10 rounded-2xl">
          <div className="flex items-center space-x-2 space-x-reverse">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            <span className="text-sm text-gray-600">در حال حذف...</span>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between">
       <h3 className="text-charcoal text-lg font-light  max-md:text-sm leading-relaxed">
  {full_address}
</h3>

        <DropdownMenu dir="rtl">
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={`bg-transparent border-none p-0${isDeleting ? " pointer-events-none opacity-50" : ""}`}
              disabled={isDeleting}
            >
              <DropDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="bg-lightGray w-fit rounded-md shadow-2xl text-sm font-light	font-vazirmatn	 text-customGray absolute left-2 top-[-48px] mt-2 z-50"
            style={{ minWidth: "150px", maxWidth: "300px" }}
          >
            <DropdownMenuItem
            disabled
              onClick={handleSetDefaultAddress}
              className="cursor-pointer hover:bg-gray-200 p-2 rounded-md w-full whitespace-nowrap"
            >
              تبدیل به آدرس پیش‌فرض
            </DropdownMenuItem>
            <Link href={`/profile/address/edit/${idAddress}`}>
              <DropdownMenuItem className="cursor-pointer hover:bg-gray-200 p-2 rounded-md w-full whitespace-nowrap">
                ویرایش{" "}
              </DropdownMenuItem>
            </Link>
            <DropdownMenuItem
              onClick={handleDeleteAddress}
              disabled={isDeleting}
              className={`cursor-pointer text-red-600 hover:bg-gray-200 p-2 rounded-md whitespace-nowrap${isDeleting ? " opacity-50" : ""}`}
            >
              حذف آدرس <DeleteAddress />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="text-charcoal text-sm font-extralight 	 mt-3 space-y-1 max-md:text-xs max-md:mt-2">
        <p>
          {state} - {city}
        </p>
        <p>کدپستی: {postal_code}</p>
        <p>تلفن: {formatPhoneNumber(mobile)}</p>
        <p>
          تحویل گیرنده: {last_name} {first_name}
        </p>
      </div>
    </div>
  );
};

export default AddressBox;
