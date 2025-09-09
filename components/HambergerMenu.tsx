"use client";
import React, { useState } from "react";
import ArrowBackMenu from "./icons/ArrowBackMenu";
import UserPorifile from "./icons/UserPorifile";
import Link from "next/link";
import { motion } from "framer-motion";
import LogOut from "./icons/LogOut";
import { deleteCookie } from "cookies-next/client";
import ShopCart from "./icons/ShopCart";
import ArrowLEftMenu from "./icons/ArrowLEftMenu";
import { getTokenFromCookie } from "@/utils/helper/getCooki";
import { useSettings } from "@/context/SettingsContext";

interface MenuItem {
  id?: number | string;
  text: string;
  link: string;
  icon?: string;
  children?: MenuItem[];
}

interface StaticMenuItem {
  id: number;
  title: string;
  icon: React.ReactNode;
  href: string;
}

interface HambergerMenuProps {
  setShow: (value: boolean) => void;
  menuItems: MenuItem[];
}

const HambergerMenuComponnent: React.FC<HambergerMenuProps> = ({
  setShow,
  menuItems,
}) => {
  const Token: string | null = getTokenFromCookie();

  const [openMenus, setOpenMenus] = useState<{ [key: string]: boolean }>({});

  const toggleMenu = (key: string | number) => {
    setOpenMenus((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };



   const {settings} = useSettings()
    if (!settings || !settings.data || !Array.isArray(settings.data)) {
    return null; 
  }

  
  const StaticMenu: StaticMenuItem[] = [
    {
      id: 0,
      title: "ناحیه کاربری",
      icon: <UserPorifile />,
      href: "/profile/me",
    },
    { id: 1, title: "سبد خرید", icon: <ShopCart />, href: "/cart#BUYCART" },
    { id: 2, title: "خروج", icon: <LogOut />, href: "/" },
  ];

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed top-0 left-0 w-full h-full bg-white z-50 flex items-start justify-center"
    >
      <div className="w-full py-3 px-4 max-h-full overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <p onClick={() => setShow(false)} className="cursor-pointer">
              <ArrowBackMenu />
            </p>
            <p className="text-lg font-light text-charcoal mr-2">منوی کاربری</p>
          </div>
          <Link href={"/profile/me"} onClick={() => setShow(false)}>
            <UserPorifile />
          </Link>
        </div>

        {/* Category List (from API) */}
        <div className="mt-8">
          {/* Menu Items (from menuItems prop) */}
          <p className="h-[1px] w-full bg-[#E6E6E6] mt-8"></p>
          <div className="mt-10">
            <ul className="flex flex-col gap-4">
              {menuItems.map((item) => {
                const hasChildren = item.children && item.children.length > 0;
                const key = item.id ?? item.text;
                const isOpen = openMenus[key] || false;

                return (
                  <li key={key}>
                    <div
                      onClick={() => hasChildren && toggleMenu(key)}
                      className="flex items-center text-lg font-medium text-Gray4 w-full justify-between cursor-pointer select-none"
                    >
                      <p className="flex items-center">
                        {item.icon ? (
                          <span
                            className="ml-4 w-5 h-5 flex items-center justify-center"
                            dangerouslySetInnerHTML={{ __html: item.icon }}
                          />
                        ) : (
                          <span className="ml-4 w-5 h-5 flex items-center justify-center">
                            ?
                          </span>
                        )}

                        {/* اگر زیرمنو هست، لینک غیر فعال میشه تا کلیک باز کنه */}
                        {hasChildren ? (
                          <span className="mr-2">{item.text}</span>
                        ) : (
                          <Link
                            href={item.link}
                            onClick={() => setShow(false)}
                            className="mr-2"
                          >
                            {item.text}
                          </Link>
                        )}
                      </p>

                      {hasChildren && (
                        <span
                          className={`transition-transform duration-300 ${
                            isOpen ? "rotate-90 text-aquaBlue" : "rotate-0 text-Gray4"
                          }`}
                        >
                          <ArrowLEftMenu />
                        </span>
                      )}
                    </div>

                    {hasChildren && isOpen && (
                      <ul className="flex flex-col gap-2 mr-8 mt-2 border-l border-gray-300 pl-4">
                        {item.children!.map((child) => (
                          <li key={child.id ?? child.text}>
                            <Link
                              href={child.link}
                              onClick={() => setShow(false)}
                              className="text-gray-600 hover:text-aquaBlue"
                            >
                              {child.text}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Static Menu Items */}
          <p className="h-[1px] w-full bg-[#E6E6E6] mt-8"></p>
          <div className="mt-10">
            <ul className="flex flex-col gap-7">
              {StaticMenu.map((item) => {
                if (!Token && item.id === 2) return null;

                return (
                  <Link
                    onClick={() => {
                      setShow(false);
                      if (item.id === 2) {
                        deleteCookie("token");
                        localStorage.clear();
                        window.location.href = "/";
                      }
                    }}
                    href={item.href}
                    key={item.id}
                    className="flex items-center text-lg font-medium text-Gray4 w-full justify-between cursor-pointer"
                  >
                    <p className="flex items-center">
                      <span className="ml-4">{item.icon}</span>
                      {item.title}
                    </p>
                    <p>
                      <ArrowLEftMenu />
                    </p>
                  </Link>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default HambergerMenuComponnent;
