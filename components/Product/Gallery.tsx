"use client";
import React, { useEffect, useMemo, useState, useRef } from "react";
import Image from "next/image";
import Resize from "../icons/Resize";
import Play from "../icons/Play";
import PopUpGallery from "./PopUpGallert";

interface ConversionLinks {
  small_85_85?: string;
  medium_548_548?: string;
  thumbnail_192_192?: string;
}

interface ImageData {
  main_link: string;
  conversion_links?: ConversionLinks;
  collection_name?: string;
  id?: number;
}

interface GalleryProps {
  data: ImageData[];
  title: string;
}

const Gallery: React.FC<GalleryProps> = ({ data, title }) => {
  const [show, setShow] = useState(false);
  const [hasVid, setHasVid] = useState<{
    index: number | undefined;
    has: boolean;
  }>({ index: undefined, has: false });
  const [isLoading, setIsLoading] = useState(true);
  const [currentMainImageIndex, setCurrentMainImageIndex] = useState(0);
  const [popUpImageIndex, setPopUpImageIndex] = useState(0); // New state for popup index
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const validImages = useMemo(
    () => data?.filter((image) => image.main_link) || [],
    [data]
  );

  // Define helper before any usage to avoid temporal dead zone errors
  const isVideo = (link: string) =>
    link.endsWith(".mp4") ||
    link.includes("youtube.com") ||
    link.includes("vimeo.com");

  const sideImages = useMemo(
    () =>
      [...validImages].sort((a, b) => {
        const order = {
          book_front_image: 1,
          book_back_image: 2,
          normal_product_main_image: 3,
          book_gallery_image: 4,
          normal_product_gallery_image: 5,
        };

        const isAVideo = isVideo(a.main_link);
        const isBVideo = isVideo(b.main_link);

        if (isAVideo && !isBVideo) {
          if (
            b.collection_name === "book_front_image" ||
            b.collection_name === "book_back_image" ||
            b.collection_name === "normal_product_main_image"
          )
            return 1;
          return -1;
        }

        if (isBVideo && !isAVideo) {
          if (
            a.collection_name === "book_front_image" ||
            a.collection_name === "book_back_image" ||
            a.collection_name === "normal_product_main_image"
          )
            return -1;
          return 1;
        }

        const aOrder = order[a.collection_name as keyof typeof order] || 6;
        const bOrder = order[b.collection_name as keyof typeof order] || 6;
        return aOrder - bOrder;
      }),
    [validImages]
  );

  useEffect(() => {
    const videoItem = data?.find(
      (src) => src.collection_name === "normal_product_video"
    );
    if (videoItem) {
      const videoIndex = sideImages.findIndex(
        (item) => item.main_link === videoItem.main_link
      );
      setHasVid((prev) => {
        const nextIndex = videoIndex >= 0 ? videoIndex : undefined;
        const next = { index: nextIndex, has: true } as const;
        if (prev.index === next.index && prev.has === next.has) return prev;
        return { index: nextIndex, has: true };
      });
    }
  }, [data, sideImages]);

  if (!data || data.length === 0) return <p>Loading...</p>;

  if (validImages.length === 0) return <p>No valid images available</p>;

  const mainImage = sideImages[currentMainImageIndex];
  const mainImageSrc =
    mainImage.conversion_links?.medium_548_548 || mainImage.main_link;

  // Touch start
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  // Touch end
  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].clientX;
    handleSwipe();
  };

  // Handle swipe
  const handleSwipe = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;

    const deltaX = touchEndX.current - touchStartX.current;
    const swipeThreshold = 50;

    if (deltaX > swipeThreshold) {
      // Swipe right → next
      setCurrentMainImageIndex((prev) =>
        prev < sideImages.length - 1 ? prev + 1 : 0
      );
    } else if (deltaX < -swipeThreshold) {
      // Swipe left → previous
      setCurrentMainImageIndex((prev) =>
        prev > 0 ? prev - 1 : sideImages.length - 1
      );
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <div className="mt-3">
      <div className="grid xl:grid-cols-[auto_98px] lg:grid-cols-[auto] max-md:grid-cols-1 gap-5 max-lg:grid-cols-[auto]">
        {/* Main image */}
        <div
          className="border max-md:relative h-[548px] cursor-pointer w-[548px] max-md:h-[360px] max-lg:h-[400px] max-lg:w-[400px] max-md:w-full border-lightGrayBlue rounded-lg flex justify-center overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="relative w-full h-full">
            {isVideo(mainImageSrc) ? (
              <video
                className="object-contain w-full h-full"
                src={mainImageSrc}
                controls
                onLoadedData={() => setIsLoading(false)}
                onClick={() => {
                  setPopUpImageIndex(0); // Start popup from first image
                  setShow(true);
                }}
              />
            ) : (
              <Image
                className={`object-contain w-full h-full transition-all duration-500 ${
                  isLoading ? "blur-lg" : ""
                }`}
                src={mainImageSrc}
                alt="Main Image"
                width={548}
                height={548}
                priority
                onLoadingComplete={() => setIsLoading(false)}
                placeholder="blur"
                blurDataURL={mainImageSrc}
                onClick={() => {
                  setPopUpImageIndex(0); // Start popup from first image
                  setShow(true);
                }}
              />
            )}
          </div>
          {/* Mobile icons */}
          <div className="left-4 absolute bottom-2 hidden max-md:block">
            <div className="bg-white w-fit opacity-60 flex items-center py-2 px-3 rounded-2xl">
              {hasVid.has && (
                <span
                  className="ml-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (hasVid.index !== undefined) {
                      setPopUpImageIndex(hasVid.index); // Open popup with video
                      setShow(true);
                    }
                  }}
                >
                  <Play />
                </span>
              )}
              <Resize />
            </div>
          </div>

          <div className="right-4 absolute bottom-2 hidden max-md:block">
            <div className="bg-white w-fit opacity-60 flex items-center py-2 px-3 rounded-2xl">
              {currentMainImageIndex + 1} از {sideImages.length}
            </div>
          </div>
        </div>

        <p className="mt-3 text-base font-bold text-customGray max-md:flex hidden w-full justify-start">
          {title}
        </p>

        {/* Side images */}
        <div className="xl:flex lg:hidden gap-2 flex-col max-md:flex-row max-md:hidden overflow-hidden max-lg:hidden">
          {sideImages.slice(0, 6).map((image, index) => {
            const sideImageSrc =
              image.conversion_links?.small_85_85 || image.main_link;
            const isVid = isVideo(image.main_link);

            return (
              <div
                key={index}
                className={`h-[85px] w-[85px] border rounded-2xl overflow-hidden relative ${
                  index === currentMainImageIndex ? "border-aquaBlue" : ""
                }`}
                onClick={() => {
                  setPopUpImageIndex(index); // Open popup with clicked image
                  setShow(true);
                }}
              >
                {isVid ? (
                  <div className="bg-gray-200 w-full h-full flex items-center justify-center rounded-2xl">
                    <Play />
                  </div>
                ) : (
                  <Image
                    src={sideImageSrc}
                    className={`h-[85px] object-cover cursor-pointer rounded-md w-[85px] transition-all duration-500 ${
                      index === 5 && sideImages.length > 6 ? "blur-md" : ""
                    }`}
                    alt={`Thumbnail ${index + 1}`}
                    width={85}
                    height={85}
                    placeholder="blur"
                    blurDataURL={sideImageSrc}
                    onLoadingComplete={() => setIsLoading(false)}
                  />
                )}
                {index === 5 && sideImages.length > 6 && (
                  <p className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white font-bold text-xs">
                    + {sideImages.length - 6}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {show && (
        <PopUpGallery
          src={sideImages}
          setShow={setShow}
          title={title}
          wich={popUpImageIndex} // Use popup-specific index
        />
      )}
    </div>
  );
};

export default Gallery;
