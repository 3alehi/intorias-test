"use client";

import React from 'react';
import CommentSuccessIcon from '../icons/CommentSuccessIcon';

interface CommentSuccessProps {
  onClose: () => void;
}

export default function CommentSuccess({ onClose }: CommentSuccessProps) {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 px-4 md:px-0"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg shadow-lg min-w-[457px] flex items-center justify-center flex-col pt-20"
        onClick={(e) => e.stopPropagation()}
      >
        <CommentSuccessIcon />
        <div className="max-w-[294px] text-center mt-2">
          <p className='text-xl text-aquaBlue font-bold'>تبریک!</p>
          <p className='text-customGray font-bold text-xl'>از مشارکت شما ممنونیم.</p>
          <p className='text-customGray font-medium'>بعد از بررسی نمایش داده خواهد شد. به دیگران در انتخاب این محصول کمک کردید.</p>
        </div>
        <div className='w-full  px-9 mt-9 bg-aquaBlue rounded-lg py-2 text-white'>
          <button className='w-full' onClick={onClose}>بازگشت</button>
        </div>
      </div>
    </div>
  );
}