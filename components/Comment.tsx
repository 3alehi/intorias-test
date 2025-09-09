"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { getProductComments } from "@/utils/api/getCommet";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import CommentAll from "./Product/CommentAll";
import { getTokenFromCookie } from "@/utils/helper/getCooki";
import { SendCommentPopUp } from "./Product/SendCommentPopUp";

// ---------- Types ----------
export interface AdvantageDisadvantage {
  id: number;
  title: string;
  status: "مثبت" | "منفی";
}

export interface MediaItem {
  id: number | string;
  url: string;
  type: "image" | "video" | "file";
}

export interface Reply {
  id: number | string;
  body: string;
  name: string;
  date: string;
}

export interface CommentItem {
  id: string | number;
  name: string;
  avatar: string;
  body: string;
  date: string;
  likes: number;
  advantages: AdvantageDisadvantage[];
  disadvantages: AdvantageDisadvantage[];
  created_at: string;
  rate: string;
  i_suggest: boolean;
  is_buyer: boolean;
  clap: number;
  media: MediaItem[];   // ✅
  replies: Reply[];     // ✅
  dislikes: number;
}


export interface Feature {
  id: string | number;
  title: string;
  rank: number; // ۰ تا ۵
  number_of_voters: number;
}

export interface Rate {
  rank: number; // میانگین امتیاز از ۵
  features: Feature[];
}

export interface CommentResponse {
  comments: CommentItem[];
  rate: Rate;
}

interface CommentQueryResult {
  data: CommentResponse;
}

interface CommentData {
  id?: string | number;
  avatar: string;
  name: string;
  body: string;
  date: string;
  likes?: number;
  advantages?: AdvantageDisadvantage[];
  disadvantages?: AdvantageDisadvantage[];
}

// ---------- Component ----------
export default function Comment() {
  const { id } = useParams<{ id: string }>();
  const [showPopUpComment, setShowPopUpComment] = useState<boolean>(false);
  const Token = getTokenFromCookie();
  const router = useRouter();

  const productId = Number(id);

  const {
    data: dataComment,
    isLoading: isLoadingComment,
    error,
    refetch: refetchComment,
  } = useQuery<CommentQueryResult>({
    queryKey: ["getComment", productId],
    queryFn: () => getProductComments(productId),
  });

  if (isLoadingComment) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-aquaBlue"></div>
      </div>
    );
  }

  if (error) {
    return <p className="text-red-500">خطا در بارگذاری نظرات</p>;
  }

  if (!dataComment?.data) {
    return <p>هیچ نظری ثبت نشده است.</p>;
  }

  // Transform CommentItem to CommentData
  const transformedComments: CommentData[] = dataComment.data.comments.map((comment) => ({
    id: comment.id,
    avatar: comment.avatar || "/default-avatar.png", // Fallback avatar
    name: comment.name || "ناشناس", // Fallback name
    body: comment.body || "بدون متن", // Fallback text
    date: comment.date,
    likes: comment.likes ?? 0,
    advantages: comment.advantages || [],
    disadvantages: comment.disadvantages || [],
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[auto_30%] gap-8 mt-12 mb-20 px-4 lg:px-0 max-md:px-0">
      {/* Ratings & Add Comment Section */}
      <div className="w-full lg:w-auto order-1 lg:order-2">
        <div className="bg-lightBlueGray p-6 rounded-2xl">
          <div className="bg-white rounded-2xl p-4 text-customGray flex xl:flex-col max-md:flex-col sm:flex-row-reverse sm:items-center gap-4 w-full max-w-full mx-auto">
            {/* عدد رتبه کلی */}
            <div className="flex flex-col items-center justify-center sm:w-1/4">
              <p className="font-medium text-3xl sm:text-4xl">{dataComment.data.rate.rank}</p>
              <p className="font-light text-xs sm:text-sm text-center mt-1">از 5 امتیاز</p>
              <p className="font-light text-xs sm:text-sm text-center mt-1">
                ({dataComment.data.comments.length} خریدار)
              </p>
            </div>

            {/* ویژگی‌ها */}
            <div className="flex flex-col gap-3 sm:w-3/4">
              {dataComment.data.rate.features.map((feature) => {
                const percent = Math.round((feature.rank / 5) * 100);
                return (
                  <div key={feature.id} className="flex flex-col w-full">
                    <div className="flex items-center justify-between mb-1 text-xs sm:text-sm">
                      <p className="text-customGray font-extralight truncate">{feature.title}</p>
                      <span className="text-gray-500">{percent}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-aquaBlue h-2 rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className="mt-6 font-extralight text-sm text-center lg:text-left max-md:hidden">
          نظر خود را درباره این کتاب ثبت کنید
        </p>
        <button
          onClick={() => {
            if (Token) {
              setShowPopUpComment(true);
            } else {
              router.push("/login");
            }
          }}
          className="w-full border border-customRed py-3 rounded-lg bg-light-gray text-lg font-medium text-customRed mt-4 max-md:hidden"
          aria-label="ثبت نظر برای محصول"
        >
          ثبت نظر
        </button>
      </div>

      {/* Comments Section */}
      <div className="p-5 order-2 lg:order-1">
        <div className="w-full border-b">
          <div className="flex relative">
            <div className="relative">
              <p className="cursor-pointer mb-2 text-customGray font-bold text-xl">
                نظرات و امتیازات
              </p>
              <motion.div
                layoutId="underline"
                className="absolute rounded-2xl bottom-0 left-0 w-full mt-2"
                style={{ height: "3px", backgroundColor: "#36BABB" }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            </div>
          </div>
        </div>

        {transformedComments.map((comment) => (
          <CommentAll key={comment.id} data={comment} />
        ))}
      </div>

      {showPopUpComment && (
        <SendCommentPopUp
        src=""
        title=""
          refetch={refetchComment}
          productId={id as string}
          setShow={setShowPopUpComment}
        />
      )}

      <div className="fixed bottom-0 left-0 w-full hidden max-md:flex bg-lightGray p-3 border-t border-gray-300 z-50 justify-center">
        <button
          onClick={() => {
            if (Token) {
              setShowPopUpComment(true);
            } else {
              router.push("/login");
            }
          }}
          className="w-[95%] bg-customRed text-white py-3 rounded-lg font-medium text-lg"
          aria-label="ثبت نظر برای محصول"
        >
          ثبت نظر
        </button>
      </div>
    </div>
  );
}