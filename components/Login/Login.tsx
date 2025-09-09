import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { sendOtp } from '@/utils/api/otp';
import toast from 'react-hot-toast';
import { useAppContext } from '@/context/context';

interface LoginProps {
  phoneNumber: string;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  setPhoneNumber: React.Dispatch<React.SetStateAction<string>>;
}

const Login: React.FC<LoginProps> = ({ phoneNumber, setPhoneNumber, setStep }) => {
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const { setHasPassword } = useAppContext();

 const handlePhoneNumberChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  let value = event.target.value;

  // فقط اعداد رو نگه دار
  value = value.replace(/[^0-9]/g, '');

  // محدود کردن طول به 11 کاراکتر
  if (value.length > 11) {
    value = value.slice(0, 11);
  }

  if (value.startsWith('9') && value.length === 10) {
    value = '0' + value;
  }

  setPhoneNumber(value);

  // فقط وقتی طول ورودی 11 است، اعتبارسنجی انجام بده
  if (value.length === 11) {
const phoneRegex = /^(09|989)[0-9]{9}$/;
    if (!phoneRegex.test(value)) {
      setError('شماره را صحیح وارد کنید');
    } else {
      setError('');
    }
  } else {
    setError(''); // در غیر این صورت ارور را پاک کن
  }
};

  const handleBlur = () => {
    // فقط وقتی چیزی وارد شده و طول 11 است، اعتبارسنجی کن
    if (phoneNumber.length === 11) {
      const phoneRegex = /^(09|989)[0-9]{9}$/;
      if (!phoneRegex.test(phoneNumber)) {
        setError('شماره را صحیح وارد کنید');
      } else {
        setError('');
      }
    } else if (phoneNumber) {
      setError('شماره باید 11 رقم باشد');
    } else {
      setError('');
    }
  };

  const handleSubmit = () => {
    const phoneRegex = /^(09|989)[0-9]{9}$/;
    if (!phoneNumber) {
      setError('لطفاً شماره موبایل خود را وارد کنید');
    } else if (phoneNumber.length !== 11) {
      setError('شماره باید 11 رقم باشد');
    } else if (!phoneRegex.test(phoneNumber)) {
      setError('شماره را صحیح وارد کنید');
    } else {
      console.log("phoneNumber", phoneNumber);
      setLoading(true);
      sendOtp(phoneNumber)
        .then((res) => {
          if (res.success) {
            console.log("res", res);
            setHasPassword(res.data.has_password);
            localStorage.setItem('hasPassword', res.data.has_password);
            localStorage.setItem('temporary_token', res.data.temporary_token);
            setError('');
            setStep(res.data.has_password ? 1 : 3);
          }
        })
        .catch(() => {
          toast.error('مشکلی پیش آمد لطفا مجدد تلاش کنید');
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  return (
    <div>
      <div className="w-full flex justify-center">
        <p className="md:text-2xl w-full flex justify-center text-darkGray mt-8 max-md:mt-1"> ثبت نام / ورود </p>
      </div>
      <div className="max-md:px-4">
        <div className="px-14 max-md:px-0">
          <p className="text-darkGray md:text-lg md:mt-27 mt-10">لطفا شماره موبایل خود را وارد کنید.</p>
       <Input
  className="border border-vibrantOrange rounded-[8px] md:rounded-2xl text-base md:text-xl mt-4 outline-none py-7 text-darkGray px-7"
  dir="ltr"
  type="tel" // یا type="text"
  value={phoneNumber}
  maxLength={11}
  onChange={handlePhoneNumberChange}
  onBlur={handleBlur}
  autoFocus
  onKeyDown={(e) => {
    
    if (e.code === 'Enter' || e.code === "NumpadEnter") {
      handleSubmit();
    }
  }}
/>
          {error && <p className="text-customRed mt-2 text-lg">{error}</p>}
        </div>
        <div className="w-full flex justify-center px-14 max-md:px-0">
          <Button
            disabled={!!error || !phoneNumber || loading || phoneNumber.length < 11}
            className="bg-aquaBlue h-[48px] max-md:h-[44px] hover:bg-teal-500 mb-12 px-[135px] w-full py-3 max-md:w-full mt-16 rounded-md transition-all duration-300 transform hover:scale-105 active:scale-95"
            onClick={handleSubmit}
          >
            {loading ? (
              <div className="w-5 h-5 border-4 border-t-transparent border-dotted border-white rounded-full animate-spin"></div>
            ) : (
              'ورود'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Login;