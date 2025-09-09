import React, { useEffect, useRef, useState } from "react";
import Close from "../icons/Close";
import ArrowRight from "../icons/ArrowRight";
import ArrowLeftt from "../icons/ArrowLeftt";
import Image from "next/image";

interface Image {
  main_link: string;
  isFrontBack?: boolean;
}

interface PopUpGalleryProps {
  setShow: (value: boolean) => void;
  src: Image[];
  title: string;
  wich: number;
}

export default function PopUpGallery({
  setShow,
  src,
  title,
  wich,
}: PopUpGalleryProps) {
  const [imgIndex, setImagIndex] = useState<number>(wich);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isPinching, setIsPinching] = useState<boolean>(false);
  const [transformOrigin, setTransformOrigin] = useState<string>("center");
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  let startX: number = 0;
  let endX: number = 0;

  const imageWrapperRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const handlePrev = () => {
    if (imgIndex < src.length - 1) setImagIndex(imgIndex + 1);
    resetZoom();
  };

  const handleNext = () => {
    if (imgIndex > 0) setImagIndex(imgIndex - 1);
    resetZoom();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      setIsPinching(true);
      // محاسبه نقطه لمس برای زوم
      const rect = imageContainerRef.current?.getBoundingClientRect();
      if (rect) {
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        const x = (touch1.clientX + touch2.clientX) / 2 - rect.left;
        const y = (touch1.clientY + touch2.clientY) / 2 - rect.top;
        const xPercent = (x / rect.width) * 100;
        const yPercent = (y / rect.height) * 100;
        setTransformOrigin(`${xPercent}% ${yPercent}%`);
      }
    } else {
      setIsPinching(false);
      startX = e.touches[0].clientX;
      if (zoomLevel > 1) {
        // حالت drag در زمان زوم
        setDragPosition({
          x: e.touches[0].clientX,
          y: e.touches[0].clientY
        });
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isPinching) {
      handlePinchMove(e); // فقط در حالت پینچ زوم را مدیریت کن
    } else if (zoomLevel > 1) {
      // حرکت دادن تصویر در حالت زوم
      if (imageWrapperRef.current) {
        const deltaX = e.touches[0].clientX - dragPosition.x;
        const deltaY = e.touches[0].clientY - dragPosition.y;
        
        const currentTransform = imageWrapperRef.current.style.transform;
        const currentTranslate = currentTransform.match(/translate\(([^)]+)\)/);
        
        let currentX = 0;
        let currentY = 0;
        
        if (currentTranslate) {
          const [x, y] = currentTranslate[1].split(',').map(val => parseFloat(val));
          currentX = x;
          currentY = y;
        }
        
        imageWrapperRef.current.style.transform = `scale(${zoomLevel}) translate(${currentX + deltaX/zoomLevel}px, ${currentY + deltaY/zoomLevel}px)`;
        
        setDragPosition({
          x: e.touches[0].clientX,
          y: e.touches[0].clientY
        });
      }
    } else {
      endX = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = () => {
    if (!isPinching && zoomLevel === 1) {
      if (startX - endX > 50) {
        handleNext();
      }
      if (endX - startX > 50) {
        handlePrev();
      }
    }
    setIsPinching(false);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel === 1) {
      startX = e.clientX;
    } else {
      // حالت drag در زمان زوم
      setDragPosition({
        x: e.clientX,
        y: e.clientY
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (e.buttons === 1) { // اگر دکمه ماوس فشرده شده باشد
      if (zoomLevel === 1) {
        endX = e.clientX;
      } else {
        // حرکت دادن تصویر در حالت زوم
        if (imageWrapperRef.current) {
          const deltaX = e.clientX - dragPosition.x;
          const deltaY = e.clientY - dragPosition.y;
          
          const currentTransform = imageWrapperRef.current.style.transform;
          const currentTranslate = currentTransform.match(/translate\(([^)]+)\)/);
          
          let currentX = 0;
          let currentY = 0;
          
          if (currentTranslate) {
            const [x, y] = currentTranslate[1].split(',').map(val => parseFloat(val));
            currentX = x;
            currentY = y;
          }
          
          imageWrapperRef.current.style.transform = `scale(${zoomLevel}) translate(${currentX + deltaX/zoomLevel}px, ${currentY + deltaY/zoomLevel}px)`;
          
          setDragPosition({
            x: e.clientX,
            y: e.clientY
          });
        }
      }
    }
  };

  const handleMouseUp = () => {
    if (zoomLevel === 1) {
      if (startX - endX > 50) {
        handleNext();
      }
      if (endX - startX > 50) {
        handlePrev();
      }
    }
    startX = 0;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomStep = 0.1;
    const minZoom = 1;
    const maxZoom = 3;

    // محاسبه نقطه ماوس برای زوم
    const rect = imageContainerRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const xPercent = (x / rect.width) * 100;
      const yPercent = (y / rect.height) * 100;
      setTransformOrigin(`${xPercent}% ${yPercent}%`);
    }

    setZoomLevel((prev) => {
      const newZoom = prev + (e.deltaY < 0 ? zoomStep : -zoomStep);
      return Math.max(minZoom, Math.min(maxZoom, newZoom));
    });
  };

  const handlePinchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const newZoom = Math.max(1, Math.min(3, dist / 100));
      setZoomLevel(newZoom);
    }
  };

  // تغییر برای تنظیم دوباره زوم روی حالت پیش‌فرض
  const resetZoom = () => {
    setZoomLevel(1);
    setTransformOrigin("center");
    if (imageWrapperRef.current) {
      imageWrapperRef.current.style.transform = `scale(1)`;
    }
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  useEffect(() => {
    if (imageWrapperRef.current) {
      if (zoomLevel === 1) {
        imageWrapperRef.current.style.transform = `scale(1)`;
      } else {
        // اگر فقط زوم تغییر کرده و هنوز translate نداریم
        const currentTransform = imageWrapperRef.current.style.transform;
        const hasTranslate = currentTransform.includes('translate');
        
        if (!hasTranslate) {
          imageWrapperRef.current.style.transform = `scale(${zoomLevel})`;
        } else {
          const currentTranslate = currentTransform.match(/translate\(([^)]+)\)/);
          if (currentTranslate) {
            imageWrapperRef.current.style.transform = `scale(${zoomLevel}) ${currentTranslate[0]}`;
          }
        }
      }
      imageWrapperRef.current.style.transformOrigin = transformOrigin;
    }
  }, [zoomLevel, transformOrigin]);

  useEffect(() => {
    if (scrollRef.current) {
      const selectedImage = scrollRef.current.children[imgIndex];
      if (selectedImage) {
        selectedImage.scrollIntoView({
          behavior: "smooth",
          inline: "center",
        });
      }
    }
  }, [imgIndex]);

  const isVideo = (link: string) => {
    return (
      link.endsWith(".mp4") ||
      link.includes("youtube.com") ||
      link.includes("vimeo.com")
    );
  };

  const sortedSrc = (() => {
    const frontBackImages = src.filter((item) => item.isFrontBack);
    const video = src.find((item) => isVideo(item.main_link));
    const otherImages = src.filter(
      (item) => !item.isFrontBack && !isVideo(item.main_link)
    );

    if (frontBackImages.length > 0) {
      if (video) {
        return [
          ...frontBackImages.slice(0, 2),
          video,
          ...frontBackImages.slice(2),
          ...otherImages,
        ];
      }
      return [...frontBackImages, ...otherImages];
    }

    if (video && otherImages.length > 0) {
      return [otherImages[0], video, ...otherImages.slice(1)];
    }

    return video ? [otherImages[0] || {}, video, ...otherImages.slice(1)] : [...otherImages];
  })();

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-[9999] max-md:h-full no-zoom"
      onClick={() => setShow(false)}
    >
      <div
        className="bg-white rounded-lg w-[948px] max-md:w-full max-md:rounded-none max-md:h-full h-[553px] shadow-lg relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-4 left-4 text-gray-500 hover:text-gray-800 border w-[45px] h-[45px] rounded-lg flex items-center justify-center z-50 max-md:border-none"
          onClick={() => setShow(false)}
        >
          <Close />
        </button>

        <div className="p-4 h-full">
          <div className="pl-[105px] max-md:pl-0 max-md:mt-12">
            <div>
              <div className="grid grid-cols-[46%_auto] max-md:flex max-md:flex-col-reverse gap-4 mt-4 h-[90%]">
                <div className="flex flex-col p-4 max-md:p-0 h-full">
                  <div className="w-full flex justify-start items-start mb-4 max-md:hidden">
                    <p className="text-gray-500 font-normal text-xl">تصاویر رسمی</p>
                  </div>
                  <div className="flex w-full items-start mb-4 justify-between text-gray-500">
                    <h1>{title}</h1>
                    <p>{sortedSrc.length} تصویر</p>
                  </div>

                  <div
                    ref={scrollRef}
                    className="gap-2 max-md:gap-3 grid grid-cols-4 max-md:flex flex-nowrap overflow-x-auto snap-x snap-mandatory scrollbar-hide max-md:pb-4"
                  >
                    {sortedSrc.map((item, index) => (
                      <div
                        key={index}
                        className={`border rounded-2xl flex-shrink-0 snap-center ${
                          imgIndex === index ? "border-orange-400" : "border-gray-200"
                        }`}
                      >
                        {isVideo(item.main_link) ? (
                          <div
                            onClick={() => {
                              setImagIndex(index);
                              resetZoom(); // بازنشانی زوم هنگام تغییر تصویر
                            }}
                            className="w-20 h-20 bg-gray-200 flex items-center justify-center rounded-2xl cursor-pointer"
                          >
                            🎬
                          </div>
                        ) : (
                          <Image
                            width={80}
                            height={80}
                            onClick={() => {
                              setImagIndex(index);
                              resetZoom(); // بازنشانی زوم هنگام تغییر تصویر
                            }}
                            className="w-20 h-20 rounded-2xl cursor-pointer object-cover"
                            src={item.main_link}
                            alt=""
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  ref={imageContainerRef}
                  className={`border rounded-2xl p-4 h-[500px] max-md:h-[60vh] flex flex-col justify-center items-center relative max-md:border-none ${
                    zoomLevel > 1 ? "cursor-move overflow-hidden" : "cursor-default overflow-auto"
                  }`}
                  onTouchStart={handleTouchStart}
                  onTouchMove={(e) => {
                    handleTouchMove(e);
                  }}
                  onTouchEnd={handleTouchEnd}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={() => (startX = 0)}
                  onWheel={handleWheel}
                >
                  <div
                    ref={imageWrapperRef}
                    style={{
                      maxWidth: "500px",
                      maxHeight: "400px",
                      transition: zoomLevel === 1 ? "transform 0.3s ease" : "none",
                    }}
                  >
                    {isVideo(sortedSrc[imgIndex].main_link) ? (
                      <video
                        className="w-full max-h-[400px] max-md:h-full object-contain rounded-2xl"
                        controls
                        src={sortedSrc[imgIndex].main_link}
                      />
                    ) : (
                      <Image
                        className="w-full max-h-[400px] max-md:h-full object-contain rounded-2xl"
                        src={sortedSrc[imgIndex].main_link}
                        alt=""
                        width={500}
                        height={400}
                      />
                    )}
                  </div>

                  {/* أزرار التنقل فقط تظهر عندما لا تكون الصورة مكبرة */}
                  {zoomLevel === 1 && (
                    <>
                      <div
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center justify-end z-30 cursor-pointer max-md:hidden p-2"
                        onClick={handlePrev}
                      >
                        <button className="text-white">
                          <ArrowLeftt />
                        </button>
                      </div>

                      <div
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center justify-end z-30 cursor-pointer max-md:hidden p-2"
                        onClick={handleNext}
                      >
                        <button className="text-white">
                          <ArrowRight />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}