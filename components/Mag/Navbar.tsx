"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HambergerMenu from "../icons/HambergerMenu";
import { useRouter } from "next/navigation";
import { useSettings } from "@/context/SettingsContext";
import getKey from "@/utils/helper/getKey";

interface MenuItem {
  ID: number;
  title: string;
  url: string;
}

interface Menu {
  name: string;
  items: MenuItem[];
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const mobileSearchBoxRef = useRef<HTMLDivElement>(null);
  const desktopSearchBoxRef = useRef<HTMLDivElement>(null);
  const mobileToggleButtonRef = useRef<HTMLButtonElement>(null);
  const desktopToggleButtonRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const { settings } = useSettings();

  useEffect(() => {
    async function fetchMenu() {
      try {
        const res = await fetch("https://sooremehr.ir/wp-json/soore/v1/menus");
        const data: Menu[] = await res.json();
        const mainMenu = data.find(
          (menu): menu is Menu => menu.name === "فهرست اصلی"
        );
        if (mainMenu && mainMenu.items) {
          setItems(mainMenu.items);
        }
      } catch (err) {
        console.error("خطا در دریافت منو:", err);
      }
    }
    fetchMenu();
  }, []);

  // مدیریت کلیک خارج از محدوده برای بستن منوی جستجو
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchOpen &&
        mobileSearchBoxRef.current &&
        desktopSearchBoxRef.current &&
        mobileToggleButtonRef.current &&
        desktopToggleButtonRef.current &&
        !mobileSearchBoxRef.current.contains(event.target as Node) &&
        !desktopSearchBoxRef.current.contains(event.target as Node) &&
        !mobileToggleButtonRef.current.contains(event.target as Node) &&
        !desktopToggleButtonRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [searchOpen]);

  const handleSearch = () => {
    if (searchValue.trim()) {
      router.push(`/mag/search?q=${encodeURIComponent(searchValue.trim())}`);
      setSearchOpen(false);
      setSearchValue("");
    }
  };

  const sidebarVariants = {
    hidden: { x: "100%" },
    visible: { x: 0 },
    exit: { x: "100%" },
  };

  if (!settings || !settings.data || !Array.isArray(settings.data)) {
    return null;
  }
  const title = getKey(settings.data, "title");

  return (
    <div>
      {/* بخش بالایی */}
      <div className="py-6 max-md:py-3 bg-customOrange max-lg:px-6 lg:px-6 ">
        <div className="container mx-auto">
          <div className="relative flex items-center justify-center max-md:justify-between max-md:px-4 max-lg:justify-start">
            <Link
              href={"/mag"}
              className="text-6xl font-extrabold max-md:text-2xl max-md:font-bold flex items-end text-white"
            >
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen(true);
                }}
                className="text-white ml-5 max-md:block hidden"
                aria-label="باز کردن منو"
              >
                <HambergerMenu />
              </button>
              MehraMag
            </Link>

            {/* جستجو موبایل */}
            <div className="text-white block md:hidden relative">
              <button
                ref={mobileToggleButtonRef}
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchOpen(!searchOpen);
                }}
                className="w-8 h-8 flex items-center justify-center"
                aria-label="جستجو"
              >
                {searchOpen ? "✕" : <Search size={20} />}
              </button>

              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="fixed top-[56px] left-0 w-full bg-customGray rounded-md shadow-lg p-2 z-50"
                  >
                    <div
                      className="flex justify-between items-center px-4"
                      ref={mobileSearchBoxRef}
                    >
                      <input
                        type="text"
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.code === "NumpadEnter") handleSearch();
                        }}
                        placeholder="جستجو در بلاگ..."
                        className="w-full max-w-[90%] px-3 py-2 rounded-md text-white bg-transparent focus:outline-none text-sm"
                      />

                      <button
                        onClick={handleSearch}
                        className="ml-2 px-3 py-2 rounded-lg bg-customOrange cursor-pointer"
                      >
                        <Search className="text-white" size={18} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/"
              className="absolute max-md:hidden left-0 text-customGray border border-white rounded-2xl py-2 px-10 text-xl font-medium"
            >
              بازگشت به {title?.value}
            </Link>
          </div>
        </div>
      </div>

      {/* منوی دسکتاپ */}
      <div className="bg-customGray py-4 max-md:hidden">
        <div className="container mx-auto max-lg:px-6 lg:px-6">
          <div className="flex items-center justify-between">
            <ul className="flex items-center gap-16 text-white">
              {items.map((item) => (
                <li key={item.ID}>
                  <Link href={item.url}>{item.title}</Link>
                </li>
              ))}
            </ul>

            {/* جستجوی دسکتاپ */}
            <div className="relative">
              <button
                ref={desktopToggleButtonRef}
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchOpen(!searchOpen);
                }}
                className="text-white w-8 h-8 flex items-center justify-center"
                aria-label="جستجو"
              >
                {searchOpen ? "✕" : <Search size={20} />}
              </button>

              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute left-0 mt-6 w-[376px] h-[55px] bg-customGray rounded-md shadow-lg p-2 z-50"
                  >
                    <div
                      className="w-full flex justify-between items-center"
                      ref={desktopSearchBoxRef}
                    >
                      <input
                        type="text"
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.code === "NumpadEnter") handleSearch();
                        }}
                        placeholder="جستجو در بلاگ..."
                        className="w-[90%] px-3 py-2 rounded-md text-white bg-transparent focus:outline-none"
                      />

                      <button
                        onClick={handleSearch}
                        className="px-2 py-2 rounded-lg bg-customOrange cursor-pointer"
                      >
                        <Search className="text-white" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* منوی موبایل */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            ></motion.div>

            <motion.nav
              className="fixed top-0 right-0 w-3/4 max-w-xs h-full bg-customOrange z-50 shadow-lg p-6 flex flex-col overflow-y-auto"
              role="menu"
              aria-label="منوی موبایل"
              variants={sidebarVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
            >
              <button
                onClick={() => setMenuOpen(false)}
                className="self-end text-white mb-6 text-3xl font-bold"
                aria-label="بستن منو"
              >
                ✕
              </button>
              <ul className="flex flex-col gap-6 text-white text-xl">
                <Link href={"/"}>بازگشت به انطوریاس</Link>
                {items.map((item) => (
                  <li key={item.ID}>
                    <Link
                      href={item.url}
                      onClick={() => setMenuOpen(false)}
                      className="block"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}