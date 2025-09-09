'use client'
import React from 'react'
import Toast from './Toast'
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function PasswordEdite() {
      const searchParams = useSearchParams();
  const passwordChanged = searchParams.get("passwordChanged");
  return (
  <div className="w-full flex flex-col items-center h-[600px] md:px-0 px-4 ">
            {passwordChanged == 'true' &&  <div className="mt-11 w-full md:px-12 px-4">
           <Toast/>

            </div>
          }
            <div className="mt-8">
              <Link href={"/changepass"}>
              <div className="flex justify-between items-center bg-light-gray py-4 px-3 rounded-lg text-customGray">
                <div>
                  <p className="font-medium text-sm md:text-base">ارسال کد تایید</p>
                  <p className="md:text-sm  text-xs font-light">
                    برای ایجاد و تغییر رمز عبور از این قسمت اقدام کنید.
                  </p>
                </div>
                <p className="mr-19">
                  <svg
                    width="10"
                    height="16"
                    viewBox="0 0 10 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M1.28125 7.3125L7.28125 1.3125C7.65625 0.90625 8.3125 0.90625 8.6875 1.3125C9.09375 1.6875 9.09375 2.34375 8.6875 2.71875L3.40625 8L8.6875 13.3125C9.09375 13.6875 9.09375 14.3438 8.6875 14.7188C8.3125 15.125 7.65625 15.125 7.28125 14.7188L1.28125 8.71875C0.875 8.34375 0.875 7.6875 1.28125 7.3125Z"
                      fill="#515869"
                    />
                  </svg>
                </p>
              </div>
            </Link>
            <p className="font-light text-customGray mt-3 text-sm md:text-base">
              کد تأیید برای ایجاد یا تغییر رمز عبور به تلفن همراهتان ارسال می‌شود.
            </p>
            </div>
          </div>  )
}
