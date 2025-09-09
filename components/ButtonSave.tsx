"use client";
import React, { useEffect, useState } from "react";
import Save from "./icons/Save";
import { getLikeStatus } from "@/utils/api/isLikeCreator";
import { deleteLikeCreatore } from "@/utils/api/deleteLikeCreatore";
import { likeCreator } from "@/utils/api/likeCreator";
import { getLikeStatusProducer } from "@/utils/api/isLikeProducer";
import { likePublisher } from "@/utils/api/likePublisher";
import { deletePublisher } from "@/utils/api/deletePublisher";

type ButtonSaveProp = {
  creator?: boolean;
  id: string;
  publisher?: boolean;
};

export default function ButtonSave({ creator, id, publisher }: ButtonSaveProp) {
  const [isLike, setIsLike] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [tooltip, setTooltip] = useState("");

  useEffect(() => {
    setInitialLoading(true);

    const fetchStatus = async () => {
      try {
        if (creator) {
          const res = await getLikeStatus(id);
          setIsLike(res.data.in_wishlist);
        } else if (publisher) {
          const res = await getLikeStatusProducer(id);
          setIsLike(res.data.in_wishlist);
        }
      } catch (err) {
        console.error("خطا در دریافت وضعیت ذخیره:", err);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchStatus();
  }, [id, creator, publisher]);

  const handleToggleLike = async () => {
    if (loading || initialLoading) return;

    setLoading(true);
    try {
      if (creator && !publisher) {
        if (isLike) {
          await deleteLikeCreatore(id);
          setIsLike(false);
          setTooltip("حذف شد");
        } else {
          await likeCreator(id);
          setIsLike(true);
          setTooltip("ذخیره شد");
        }
      } else if (publisher && !creator) {
        if (isLike) {
          await deletePublisher(id);  // احتمالا باید deleteLikeProducer باشه، چک کن
          setIsLike(false);
          setTooltip("حذف شد");
        } else {
          await likePublisher(id);
          setIsLike(true);
          setTooltip("ذخیره شد");
        }
      }

      setTimeout(() => setTooltip(""), 2500);
    } catch (error) {
      console.error("خطا در تغییر وضعیت ذخیره:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-fit">
      {/* Tooltip */}
      {tooltip && (
        <div className="absolute -top-10 left-1/2 w-[90px] -translate-x-1/2 bg-gray-800 text-white text-sm px-3 py-1 rounded-lg shadow-lg z-10 transition-opacity duration-300">
          {tooltip}
        </div>
      )}

      {/* Button */}
      <button
        onClick={handleToggleLike}
        className={`text-customGray flex items-center border px-10 py-3 rounded-lg transition-all duration-300 ease-in-out ${
          loading || initialLoading
            ? "opacity-60 cursor-not-allowed"
            : "hover:text-aquaBlue hover:border-aquaBlue hover:scale-110"
        }`}
        aria-label={isLike ? "حذف از ذخیره‌ها" : "ذخیره"}
        disabled={loading || initialLoading}
      >
        {loading || initialLoading ? (
          <div className="animate-spin text-xl" />
        ) : (
          <Save />
        )}
        <span className="mr-4">{isLike ? "حذف از ذخیره‌ها" : "ذخیره"}</span>
      </button>
    </div>
  );
}
