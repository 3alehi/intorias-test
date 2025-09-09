// ForgetPass.tsx
"use client";
import React, { useState } from "react";
import ShowPass from "../icons/ShowPass";
import UnShowPass from "../icons/UnShowPass";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { resetPassword } from "@/utils/api/ResetePass";

interface ForgetPassProps {
  setStep: () => void; 
}

const ForgetPass: React.FC<ForgetPassProps> = ({ setStep }) => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const Token = localStorage.getItem("temporary_token_Foreget_Password") ?? "";

  const handleSubmit = async () => {
    if (password.length < 4) return setError("رمز عبور باید حداقل ۴ کاراکتر باشد.");
    if (password !== confirmPassword) return setError("رمز عبور و تکرار آن یکسان نیستند.");
    setError("");
    setLoading(true);

    try {
      const res = await resetPassword(password, confirmPassword, Token);
      if (res.success) {
        setStep();
      } 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-14 max-md:px-4 w-full md:w-[50%]">
   

      <p className="text-lg text-darkGray mt-24 max-md:mt-9">رمز عبور جدید خود را وارد کنید</p>
      <div
        className={`bg-white flex items-center mt-4 border rounded-2xl px-4 ${
          error && password !== confirmPassword ? "border-red-500" : "border-gray-300"
        } focus-within:border-vibrantOrange transition-all duration-300`}
      >
        <i onClick={() => setShow(!show)} className="cursor-pointer">
          {show ? <UnShowPass /> : <ShowPass />}
        </i>
        <Input
          autoFocus
          value={password}
          dir="ltr"
          onChange={(e) => setPassword(e.target.value)}
          type={show ? "text" : "password"}
          className="text-2xl w-[90%] border-none rounded-2xl py-6"
          onKeyDown={(e) => {
            if (e.code === "Enter" || e.code === "NumpadEnter") handleSubmit();
          }}
        />
      </div>

      <p className="text-lg text-darkGray mt-4 max-md:mt-9">تکرار رمز عبور</p>
      <div
        className={`bg-white flex items-center mt-4 border rounded-2xl px-4 ${
          error && password !== confirmPassword ? "border-red-500" : "border-gray-300"
        } focus-within:border-vibrantOrange transition-all duration-300`}
      >
        <i onClick={() => setShow(!show)} className="cursor-pointer">
          {show ? <UnShowPass /> : <ShowPass />}
        </i>
        <Input
          value={confirmPassword}
          dir="ltr"
          onChange={(e) => setConfirmPassword(e.target.value)}
          type={show ? "text" : "password"}
          className="text-2xl w-[90%] border-none rounded-2xl py-6"
          onKeyDown={(e) => {
            if (e.code === "Enter" || e.code === "NumpadEnter") handleSubmit();
          }}
        />
      </div>

      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

      <div className="w-full flex justify-center">
    <Button
  onClick={handleSubmit}
  disabled={password.length < 4 || loading}
  className="bg-aquaBlue hover:bg-teal-500 mb-12 w-full py-3 max-md:w-full mt-16 rounded-md transition-all duration-300 transform hover:scale-105 active:scale-95 flex justify-center items-center"
>
  {loading ? (
    <div className="flex items-center space-x-2">
      <div className="animate-spin border-t-2 border-b-2 border-white border-solid w-6 h-6 rounded-full"></div>
      <span>در حال بارگذاری...</span>
    </div>
  ) : (
    "تایید"
  )}
</Button>

      </div>
    </div>
  );
};

export default ForgetPass;
