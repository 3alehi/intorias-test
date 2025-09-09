"use client";
import React, { useState } from "react";
import Close from "./icons/Close";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

export default function Toast() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(true);
  const handleClose = () => {
    setVisible(false); 

    const params = new URLSearchParams(searchParams.toString());
    params.delete("passwordChanged");

    const newUrl = params.toString()
      ? `${pathname}?${params.toString()}`
      : pathname;

    router.replace(newUrl, { scroll: false });
  };

  if (!visible) return null; 

  return (
    <div className="w-full bg-[#F2FFFF] border border-aquaBlue flex items-center justify-between text-customGray font-medium  text-base md:text-lg md:py-5 py-3 md:px-9 px-3 rounded-2xl">
      همه‌چیز آماده‌ست! رمز عبورتون با موفقیت تغییر کرد.
      <button onClick={handleClose}>
        <Close />
      </button>
    </div>
  );
}
