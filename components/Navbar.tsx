"use client";
import React, { useEffect, useState } from "react";
import Card from "./icons/Card";
import Login from "./icons/Login";
import Link from "next/link";
import Category from "./Category";
import { useUserContext } from "@/context/UserContext";
import ProfileIcons from "./icons/ProfileIcons";
import HambergerMenu from "./icons/HambergerMenu";
import { usePathname } from "next/navigation";
import { useTotalItems } from "@/context/ContextCartShop";
import HambergerMenuComponnent from "./HambergerMenu";
import SearchComponnent from "./SearchComponnent";
import { AnimatePresence } from "framer-motion";
import { useSettings } from "@/context/SettingsContext";
import { getLogoSrc, getMenuItems } from "@/utils/helper/getLogoSrc";
import Image from "next/image";

const Navbar: React.FC = () => {
  const { mobile, isLoading } = useUserContext();
  const { settings } = useSettings();

  const logoSrc = getLogoSrc(settings);
  const menuItems = getMenuItems(settings);
  const rout = usePathname();
  const [hambergerMenuShow, setHambergerMenuShow] = useState<boolean>(false);
  const { totalItems, isLoading: isCartLoading } = useTotalItems();
  const [allowCartLoader, setAllowCartLoader] = useState<boolean>(false);

  useEffect(() => {
    try {
      const seen = typeof window !== "undefined" ? sessionStorage.getItem("seenCartLoader") : "1";
      setAllowCartLoader(!seen);
    } catch {
      setAllowCartLoader(true);
    }
  }, []);

  useEffect(() => {
    if (allowCartLoader && !isCartLoading) {
      try {
        sessionStorage.setItem("seenCartLoader", "1");
      } catch {}
      setAllowCartLoader(false);
    }
  }, [allowCartLoader, isCartLoading]);

  // Skeleton for login/cart buttons
  const renderAuthButtons = () => {
    if (isLoading) {
      return (
        <div className="flex items-center gap-6">
          <div className="w-20 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
          <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
        </div>
      );
    }

    return (
      <>
        {mobile ? (
          <Link href={"/profile/me"} className="cursor-pointer">
            <ProfileIcons />
          </Link>
        ) : (
          <Link
            href={"/login"}
            className="flex border rounded-lg py-3 px-3 max-md:px-1 max-md:py-1 items-center cursor-pointer text-slate-custom font-medium"
            aria-label="Login/Register"
          >
            <Login />
            <span className="mr-4 max-md:hidden">ورود / ثبت نام</span>
          </Link>
        )}
        <Link href="/cart#BUYCART" className="cursor-pointer relative">
          <Card className="max-sm:w-[24px] max-sm:h-[22px]" />
          {totalItems != 0 && (
            <p className="absolute -top-3 -right-3 w-5 h-5 bg-customRed text-white text-xs flex items-center justify-center rounded-full">
              {totalItems}
            </p>
          )}
        </Link>
      </>
    );
  };

  return (
    <div
      className={`w-full font-vazirmatn mb-[50px] max-lg:mb-0 max-md:mb-0 sticky top-0 max-md:static bg-white z-50 md:px-6 max-md:px-4 max-md:border-b max-md:border-aquaBlue max-lg:border-b  max-lg:border-aquaBlue max-md:py-2 ${
        (rout === "/profile/me" ||
          rout === "/profile/address/new" ||
          rout.includes("/profile/order/info")) &&
        "max-md:hidden"
      }`}
    >
      <div className="container mx-auto py-2 max-md:py-0 max-md:pt-3">
        <div className="flex justify-between w-full">
          <div className="flex items-center w-[60%]">
            <i
              className="ml-4 hidden max-md:block max-lg:block cursor-pointer"
              onClick={() => {
                setHambergerMenuShow(true);
              }}
            >
              <HambergerMenu />
            </i>
            <Link href={"/"}>
              <Image
                alt="header-logo"
                src={logoSrc || ""}
                width={92}
                height={40}
                unoptimized
                className="w-[92px] h-[40] max-md:w-[92px] md:w-[100px] max-md:h-9 ml-10"
                loading="lazy"
              />
            </Link>
            <SearchComponnent setShow={() => {}} show={false} />
          </div>
          <div className="flex items-center w-[30%] justify-end gap-6">
            {renderAuthButtons()}
          </div>
        </div>
      </div>
      <Category menuItems={menuItems} />
      <AnimatePresence>
        {hambergerMenuShow && (
          <HambergerMenuComponnent
            menuItems={menuItems}
            setShow={setHambergerMenuShow}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Navbar;
