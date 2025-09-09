'use client';
import React, { useEffect, useState } from "react";

export default function Share({ title }: { title: string }) {
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    if (navigator.share && typeof navigator.share === 'function') {
      setCanShare(true);
    }
  }, []);

  const handleShare = async () => {
    if (!navigator.share) return;

    try {
      await navigator.share({
        title: typeof document !== 'undefined' ? document.title : title,
        text: title,
        url: typeof window !== 'undefined' ? window.location.href : '',
      });
    } catch {
      // کاربر عملیات را لغو کرده یا خطایی رخ داده است
    }
  };

  if (!canShare) return null; // اگر پشتیبانی نکرد، چیزی نمایش داده نشود

  return (
    <div className="w-full flex justify-between items-center select-none">
      <p
        className="py-2 rounded-full bg-aquaBlue px-5 font-bold text-white cursor-pointer flex items-center"
        onClick={handleShare}
      >
        اشتراک گذاری
        <span className="mr-2">
          <svg
            width="18"
            height="17"
            viewBox="0 0 18 17"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10.125 7.6875H10.9688C11.4258 7.6875 11.8125 8.07422 11.8125 8.53125V9.375V10.3945L16.0312 6.5625L11.8125 2.76562V3.75V4.59375C11.8125 5.08594 11.4258 5.4375 10.9688 5.4375H10.125H6.1875C3.69141 5.4375 1.6875 7.47656 1.6875 9.9375C1.6875 10.5 1.72266 10.9922 1.86328 11.4141C2.46094 9.26953 4.39453 7.6875 6.75 7.6875H10.125ZM10.125 9.375V9.41016H8.4375H6.75C4.88672 9.41016 3.375 10.9219 3.375 12.7852C3.375 13.3828 3.51562 13.8398 3.69141 14.1914C3.76172 14.2969 3.79688 14.3672 3.86719 14.4727C3.97266 14.5781 4.04297 14.6836 4.14844 14.7539C4.14844 14.7891 4.18359 14.7891 4.18359 14.8242C4.35938 15 4.46484 15.2109 4.46484 15.457C4.46484 15.8438 4.18359 16.125 3.79688 16.125C3.69141 16.125 3.58594 16.125 3.51562 16.0898C3.41016 16.0195 3.26953 15.9492 3.12891 15.8438C3.02344 15.7734 2.91797 15.7031 2.8125 15.6328C2.67188 15.5273 2.53125 15.4219 2.39062 15.3164C1.33594 14.4023 0 12.6797 0 9.9375C0 6.52734 2.74219 3.75 6.1875 3.75H8.4375H10.125V2.0625V1.5C10.125 1.07812 10.3711 0.65625 10.793 0.480469C11.1797 0.304688 11.6719 0.375 11.9883 0.691406L17.6133 5.75391C17.8594 5.96484 18 6.24609 18 6.5625C18 6.91406 17.8594 7.19531 17.6133 7.40625L11.9883 12.4688C11.6719 12.7852 11.1797 12.8555 10.793 12.6797C10.3711 12.5039 10.125 12.082 10.125 11.625V11.0625V9.375Z"
              fill="#575757"
            />
          </svg>
        </span>
      </p>
    </div>
  );
}
