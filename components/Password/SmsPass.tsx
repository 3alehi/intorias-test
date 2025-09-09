"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../ui/input-otp";
import { Button } from "../ui/button";
import { SendOtpForgetPass } from "@/utils/api/SendOtpForgetPass";
import { verifyOtpPass } from "@/utils/api/verifyOtpPass";
import { useUserContext } from "@/context/UserContext";

interface SmsProps {
  setStep: React.Dispatch<React.SetStateAction<number>>;
}

const SmsPass: React.FC<SmsProps> = ({ setStep }) => {
  const [value, setValue] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState<number>(120);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const hasSentOtp = useRef<boolean>(false);
  const { mobile } = useUserContext();
  const inputsRef = useRef<(HTMLDivElement | null)[]>([]);

  // ارسال خودکار OTP وقتی موبایل موجود باشه
  useEffect(() => {
    if (!mobile || hasSentOtp.current) return;

    hasSentOtp.current = true;
    const sendOtp = async () => {
      setLoading(true);
      try {
        const res = await SendOtpForgetPass(mobile);
        if (res.success) {
          localStorage.setItem(
            "temporary_token_Foreget_Password",
            res.data.temporary_token
          );
          setTimeLeft(120);
        } else {
          hasSentOtp.current = false;
        }
      } catch {
        hasSentOtp.current = false;
      } finally {
        setLoading(false);
      }
    };

    sendOtp();
  }, [mobile]);

  // بررسی OTP
  const handleOtpVerify = useCallback(async () => {
    if (!value || value.length !== 6) return;
    setLoading(true);
    try {
      const Token =
        localStorage.getItem("temporary_token_Foreget_Password") ?? "";
      const res = await verifyOtpPass(value, Token);
      if (res.success) {
        localStorage.setItem(
          "temporary_token_Foreget_Password",
          res.data.temporary_token
        );
        setStep(2);
      } else {
        setError(true); // اشتباه وارد شد
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [value, setStep]);

  // فعال شدن handleOtpVerify وقتی طول کد به 6 رسید
  useEffect(() => {
    if (value.length === 6) handleOtpVerify();
  }, [value, handleOtpVerify]);

  // تایمر
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  // ارسال مجدد OTP
  const handleResend = async () => {
    if (timeLeft > 0 || !mobile) return;
    setLoading(true);
    try {
      const res = await SendOtpForgetPass(mobile);
      if (res.success) {
        localStorage.setItem(
          "temporary_token_Foreget_Password",
          res.data.temporary_token
        );
        setTimeLeft(120);
        setValue(""); // پاک کردن کد
        setError(false); // بازگرداندن border به حالت عادی
        hasSentOtp.current = true;
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="px-14 max-md:px-4">
      <div className="mt-8 flex items-center justify-between w-full relative">
        <p className="text-darkGray md:text-2xl text-base text-center w-full">
          کد تایید
        </p>
      </div>

      <p className="mt-9 text-aquaBlue md:text-lg text-sm font-medium">
        کد تایید برای شماره {mobile} پیامک شد
      </p>
      <p className="text-base text-darkGray mt-7 md:text-lg font-normal">
        کد تایید را وارد کنید
      </p>

      <div className="w-full flex justify-center mt-2 sm:mt-3 md:mt-4">
        <div className="space-y-2">
          <InputOTP
            dir="ltr"
            maxLength={6}
            value={value}
            autoFocus
            onChange={(val) => {
              // فقط اعداد
              const numericVal = val.replace(/\D/g, "");
              setValue(numericVal);
              if (error) setError(false); // پاک کردن خطا هنگام تایپ
            }}
          >
            <InputOTPGroup autoFocus className="flex gap-2 sm:gap-3 md:gap-4">
              {[5, 4, 3, 2, 1, 0].map((i) => (
                <InputOTPSlot
                  key={i}
                  index={i}
                  ref={(el) => {
                    inputsRef.current[i] = el; // فقط اختصاص بده
                  }}
                  onFocus={() => setError(false)}
                  // اجازه پاک و ویرایش
                  onKeyDown={(e) => {
                    if (!/[0-9]|Backspace|Delete|ArrowLeft|ArrowRight/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  className={`rounded-xl sm:rounded-xl md:rounded-2xl 
                    w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 
                    text-center text-sm sm:text-base md:text-lg 
                    border ${error ? "border-red-500" : "border-vibrantOrange"}`}
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
      </div>

      {/* نمایش پیام خطا */}
      {error && (
        <div className="w-full flex justify-center mt-4">
          <p className="text-red-500 text-sm max-md:text-xs">
            کد ورود اشتباه است
          </p>
        </div>
      )}

      <div className="flex w-full justify-center mt-8 flex-col items-center">
        <p className="text-darkGray text-lg max-md:text-sm">
          {!minutes && !seconds ? (
            <span className="cursor-pointer text-aquaBlue" onClick={handleResend}>
              دریافت مجدد
            </span>
          ) : (
            <>
              {minutes < 10 ? `0${minutes}` : minutes}:
              {seconds < 10 ? `0${seconds}` : seconds}
              <span className="ml-2">مانده تا دریافت مجدد کد</span>
            </>
          )}
        </p>

        <Button
          onClick={handleOtpVerify}
          disabled={value.length !== 6 || loading}
          className="bg-aquaBlue max-md:h-[44px] hover:bg-teal-500 
                     mb-12 px-[135px] py-3 w-full mt-16 max-md:mt-7 
                     rounded-md transition-all duration-300 
                     transform hover:scale-105 active:scale-95"
        >
          {loading ? (
            <div className="flex justify-center items-center space-x-2">
              <div className="animate-spin border-t-2 border-b-2 border-white border-solid w-6 h-6 rounded-full"></div>
              <span>در حال بارگذاری...</span>
            </div>
          ) : (
            "ورود"
          )}
        </Button>
      </div>
    </div>
  );
};

export default SmsPass;
