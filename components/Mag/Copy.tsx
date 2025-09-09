"use client";
import React from "react";
import toast from "react-hot-toast";

export default function CopyUrl() {
  const getFullURL = () => {
    if (typeof window === "undefined") return "";
    return window.location.href; // Gets full URL including domain
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(decodeURIComponent(getFullURL()));
      // Optional: Add a toast notification or visual feedback
      toast.success("باموفقیت کپی شد")
    } catch (err) {
      console.error("Failed to copy URL: ", err);
    }
  };

  return (
    <div
      className="flex max-md:hidden items-center rounded-2xl bg-lightGrayBlue py-2 px-8 max-md:px-0 max-md:py-0 max-md:bg-transparent text-[#666666] cursor-pointer"
      onClick={copyToClipboard}
      title="Click to copy URL"
    >
<p
  className="max-w-[200px] text-gray-700 text-right ml-5 max-md:hidden truncate"
  dir="auto"
>
  {getFullURL()}
</p>
      <svg
        width="19"
        height="19"
        viewBox="0 0 19 19"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M18.6484 3.87109L15.3789 0.601562C15.168 0.390625 14.8867 0.25 14.5703 0.25H10.5273C9.57812 0.25 8.83984 1.02344 8.83984 1.9375V12.0625C8.83984 13.0117 9.57812 13.75 10.5273 13.75H17.3125C18.2266 13.75 19 13.0117 19 12.0625V4.67969C18.9648 4.36328 18.8594 4.08203 18.6484 3.87109ZM15.0273 1.05859L18.1914 4.1875H15.9062C15.4141 4.1875 15.0625 3.83594 15.0625 3.34375V1.05859H15.0273ZM18.4023 12.0625C18.4023 12.6953 17.875 13.1875 17.2773 13.1875H10.5273C9.89453 13.1875 9.40234 12.6953 9.40234 12.0625V1.9375C9.40234 1.33984 9.89453 0.8125 10.5273 0.8125H14.4648V3.34375C14.4648 4.15234 15.0977 4.75 15.8711 4.75H18.4023V12.0625ZM10.8086 16C10.6328 16 10.5273 16.1406 10.5273 16.2812V16.5625C10.5273 17.1953 10 17.6875 9.40234 17.6875H2.65234C2.01953 17.6875 1.52734 17.1953 1.52734 16.5625V6.4375C1.52734 5.83984 2.01953 5.3125 2.65234 5.3125H6.30859C6.44922 5.3125 6.58984 5.20703 6.58984 5.03125C6.58984 4.89062 6.48438 4.75 6.30859 4.75H2.65234C1.70312 4.75 0.964844 5.52344 0.964844 6.4375V16.5625C0.964844 17.5117 1.70312 18.25 2.65234 18.25H9.40234C10.3164 18.25 11.0898 17.5117 11.0898 16.5625V16.2812C11.0898 16.1406 10.9844 16 10.8086 16Z"
          fill="#666666"
        />
      </svg>
    </div>
  );
}