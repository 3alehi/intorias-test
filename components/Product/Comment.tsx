import React from "react";
import Like from "../icons/Like";

interface CommentData {
  id?: string | number;
  avatar: string;
  name: string;
  body: string;
  date: string;
  likes?: number;
}

interface CommentProps {
  data: CommentData;
}

export default function Comment({ data }: CommentProps) {

  return (
    <div className="border rounded-2xl py-4 px-3 min-h-[320px] w-full max-w-[469px] flex flex-col justify-between z-10">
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
        <p className="mt-4 leading-8 text-customGray font-extralight line-clamp-4"
        style={{overflowWrap: 'anywhere'}}>
          {data.body}
        </p>
      </div>

      {/* بخش تاریخ و لایک */}
      <div className="flex justify-between items-center mt-2">
        <p className="text-sm text-customGray font-light">{data.date}</p>
        {/* اگر خواستی لایک فعال بشه */}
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
