"use client";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Back from "@/components/icons/Back";
import Favoritess from "@/components/Profile/favorites/Favoritess";
import MyList from "@/components/Profile/MyList/MyList";



const items = [
  { id: 4, title: "علاقه مندی‌های من", hash: "#favoritess" },
  { id: 2, title: "لیست‌های من", hash: "#mylist" },
];

const Page: React.FC = () => {
  const [activeItem, setActiveItem] = useState<number>(4);

  useEffect(() => {
    const updateActiveItem = () => {
      const currentHash = window.location.hash || "#favoritess"; 
      const mainHash = currentHash.split("&")[0];

      const foundItem = items.find((item) => item.hash === mainHash);
      setActiveItem(foundItem ? foundItem.id : 4);
    };

    updateActiveItem();
    window.addEventListener("hashchange", updateActiveItem);

    return () => {
      window.removeEventListener("hashchange", updateActiveItem);
    };
  }, []);

  const handleTabClick = (id: number, hash: string) => {
    setActiveItem(id);
    window.location.hash = hash;
  };

  return (
    <div>
      <Link href={"/profile/me"} className="hidden max-md:block mt-7 px-4">
        <p className="text-text-sm flex text-customGray items-center">
          <Back />
          <span className="mr-4">لیست‌ها و اطلاع رسانی‌ها</span>
        </p>
      </Link>
      <div className="flex justify-between pr-10 max-md:mt-8 max-md:pr-3 max-md:border-b">
        <div className="flex relative items-end overflow-x-auto whitespace-nowrap max-md:pr-4 scrollbar-hide">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative"
              onClick={() => handleTabClick(item.id, item.hash)}
            >
              <p
                className={`px-5 max-md:text-base cursor-pointer mb-2  ${
                  activeItem === item.id
                    ? "text-turquoise font-medium"
                    : "text-customGray font-light"
                }`}
              >
                {item.title}
              </p>
              {activeItem === item.id && (
                <motion.div
                  layoutId="underline"
                  className="absolute rounded-2xl bottom-0 left-0 w-full mt-2"
                  style={{
                    height: "3px",
                    backgroundColor: "#36BABB",
                  }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </div>
          ))}
        </div>
    
      </div>

      <div className="border max-md:border-none rounded-2xl border-lightGrayBlue2 py-6 px-4 max-md:px-0">
        {activeItem === 4 && <Favoritess />}
     
        {activeItem === 2 &&<MyList/>}
      </div>
    </div>
  );
};

export default Page;
