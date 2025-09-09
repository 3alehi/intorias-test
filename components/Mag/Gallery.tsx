"use client";

import React, { useState, useRef, useEffect } from "react";
import ArrowRight from "../icons/ArrowRight";  // مطمئن شو مسیر درست باشه
import ArrowLeftt from "../icons/ArrowLeftt";

interface GalleryProps {
  images: string[];
  open?:boolean;
  isGalleryOpen?:boolean
setIsGalleryOpen?: (open: boolean) => void;
}

export default function Gallery({ images , open ,isGalleryOpen ,setIsGalleryOpen }: GalleryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const thumbnailsRef = useRef<HTMLDivElement>(null);

  // باز کردن لایت‌باکس روی تصویر انتخاب شده
  function openLightbox(index: number) {
    setCurrentIndex(index);
    setIsOpen(true);
  }

  function closeLightbox() {
    if(open){
setIsGalleryOpen?.(true);
    }

      setIsOpen(false);
    
    
  }

  // عکس قبلی
  function prevImage(e: React.MouseEvent) {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }

  // عکس بعدی
  function nextImage(e: React.MouseEvent) {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }

  // اسکرول خودکار نوار تصاویر کوچک به تصویر انتخاب‌شده
  useEffect(() => {
    if (thumbnailsRef.current) {
      const thumbnail = thumbnailsRef.current.children[currentIndex] as HTMLElement;
      thumbnail?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [currentIndex]);

useEffect(() => {
  if (open) {
    openLightbox(0);
    
  } else {
    setIsOpen(false); 
  }
}, [open ,isGalleryOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
  {!open &&(
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 max-md:grid-cols-2 gap-4">
        {images.map((src, index) => (
          <img
            key={index}
            src={src}
            alt={`عکس شماره ${index + 1}`}
            className="w-[269px] h-[269px] object-cover rounded-2xl cursor-pointer shadow-md hover:scale-105 transition-transform duration-300"
            onClick={() => openLightbox(index)}
            loading="lazy"
            draggable={false}
          />
        ))}
      </div>
  )}

      {/* لایت‌باکس */}
      {isOpen  && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center z-50 p-4"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="نمایش گالری عکس"
        >
          <div
            className="relative w-full max-w-5xl max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* عکس اصلی */}
            <img
              src={images[currentIndex]}
              alt={`عکس شماره ${currentIndex + 1}`}
              className="w-full max-h-[70vh] object-contain rounded-lg shadow-lg select-none"
              loading="lazy"
              draggable={false}
            />
          </div>

          {/* نوار عکس‌های کوچک */}
          <div
            ref={thumbnailsRef}
            className="fixed bottom-0 left-0 right-0 bg-black bg-opacity-80 p-2 flex gap-3 overflow-x-auto scrollbar-thin scrollbar-hide scrollbar-thumb-gray-600 scrollbar-track-gray-300"
            tabIndex={0}
            aria-label="نوار تصاویر کوچک"
            style={{ zIndex: 60 }}
          >
            {images.map((src, index) => (
              <img
                key={index}
                src={src}
                alt={`تصویر کوچک شماره ${index + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(index);
                }}
                className={`h-16 rounded-md cursor-pointer border-4 transition-all duration-300 select-none ${
                  index === currentIndex
                    ? "border-blue-500 scale-110 shadow-lg"
                    : "border-transparent hover:scale-105 hover:brightness-90"
                }`}
                loading="lazy"
                draggable={false}
              />
            ))}
          </div>

          {/* دکمه‌های ناوبری */}
          <button
            onClick={nextImage}
            className="absolute top-1/2 left-2 -translate-y-1/2 rounded-2xl bg-lightGrayBlue text-white text-3xl px-3 py-1 shadow-lg hover:bg-opacity-80 transition"
            aria-label="عکس بعدی"
            >
            <ArrowLeftt />
          </button>
          <button
            onClick={prevImage}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-2xl bg-lightGrayBlue text-white text-3xl px-3 py-1 shadow-lg hover:bg-opacity-80 transition"
            aria-label="عکس قبلی"
          >
            <ArrowRight />
          </button>

          {/* دکمه بستن */}
          <button
            onClick={closeLightbox}
            className="absolute top-3 right-3 rounded-full text-white text-3xl px-3 py-1 shadow-lg hover:bg-opacity-80 transition"
            aria-label="بستن گالری"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
