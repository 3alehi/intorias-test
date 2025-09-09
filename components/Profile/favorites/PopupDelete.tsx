import { Button } from "@/components/ui/button";
import React from "react";

interface PopupDeleteProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  message?: string;
  isLoading?: boolean; // ← اضافه شده
}

export default function PopupDelete({
  isOpen,
  onClose,
  onConfirm,
  message = "آیا از حذف این مورد مطمئن هستید؟",
  isLoading,
}: PopupDeleteProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-sm">
        <p className="text-center text-lg mb-4">{message}</p>
        <div className="flex justify-around">
        <Button
  onClick={onConfirm}
  disabled={isLoading}
  className="w-24 text-center bg-customRed hover:bg-red-800 disabled:bg-red-500" // عرض ثابت برای جلوگیری از پرش
>
  {isLoading ? "در حال حذف..." : "تأیید"}
</Button>


          <button
            onClick={onClose}
            className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  );
}
