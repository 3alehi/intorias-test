import React, { useState } from "react";
import Like from "../icons/Like";

interface AdvantageDisadvantage {
  id: number;
  title: string;
  status: "مثبت" | "منفی";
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

interface CommentProps {
  data: CommentData;
}

export default function CommentAll({ data }: CommentProps) {
  const [showFull, setShowFull] = useState(false);

  // متن طولانی یا کوتاه بودن برای دکمه مشاهده بیشتر
  const isLongText = data.body && data.body.split("\n").length > 4;

  return (
    <div className="border rounded-2xl py-4 px-3 w-full mx-auto flex flex-col z-10">
      <div className="grid grid-cols-[auto_30%] gap-4 max-md:grid-cols-[auto]">
        <div>
          {/* بخش عکس و نام کاربر */}
          <div className="flex items-center">
            <img
              className="w-[50px] h-[50px] object-cover rounded-full"
              src={data.avatar}
              alt={data.name || "profile"}
            />
            <p className="mr-5 text-customGray font-semibold text-sm">
              {data.name}
            </p>
          </div>

          {/* متن کامنت */}
          <p
            className={`mt-4 text-customGray font-extralight   whitespace-pre-wrap leading-6 ${
              !showFull ? "line-clamp-4" : ""
            }`}
            style={{ minHeight: "96px" , overflowWrap: 'anywhere' } } // حداقل ۴ خط
          >
            {data.body || " "} {/* حتی اگر متن خالی باشه */}
          </p>

          {/* دکمه مشاهده بیشتر / کمتر */}
          {isLongText && (
            <button
              onClick={() => setShowFull(!showFull)}
              className="text-aquaBlue mt-2 text-sm font-medium"
            >
              {showFull ? "مشاهده کمتر" : "مشاهده بیشتر"}
            </button>
          )}
        </div>

        {/* مزایا و معایب */}
        <div className="flex flex-col gap-2 text-sm font-medium text-customGray max-sm:hidden">
          {data.advantages?.slice(0, 2).map((adv) => (
            <p key={adv.id}>
              <span className="text-aquaBlue">+</span> {adv.title}
            </p>
          ))}
          <div className="mt-5"></div>
          {data.disadvantages?.slice(0, 2).map((dis) => (
            <p key={dis.id}>
              <span className="text-customRed">-</span> {dis.title}
            </p>
          ))}
        </div>
      </div>

      {/* بخش تاریخ و لایک */}
      <div className="flex justify-between items-center mt-3">
        <p className="text-sm text-customGray font-light">{data.date}</p>
        <p className="flex items-center cursor-pointer">
          <span className="ml-2 text-lg text-customGray font-extralight">
            {data.likes ?? 0}
          </span>
          <Like />
        </p>
      </div>
    </div>
  );
}
