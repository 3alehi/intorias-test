"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Product from "./Product";
import FaivoriteList from "./FaivoriteList";
import FavoriteProducer from "./FavoriteProducer";
import FavoritCreator from "./FavoritCreator";

export default function Favoritess() {
  const [activeItems, setActiveItems] = useState<number>(1);
  const [type, setType] = useState<string>("products");

  const listItems = [
    { id: 1, name: "محصولات", hash: "products" },
    { id: 2, name: "لیست‌ها", hash: "lists" },
    { id: 3, name: "پدیدآورندگان", hash: "creators" },
    { id: 4, name: "ناشر و تولیدکننده", hash: "publishers" },
  ];

  const tabRefs = useRef<(HTMLDivElement | null)[]>([]);

  const updateHash = (hash: string) => {
    window.location.hash = `favoritess&type=${hash}`;
  };

  useEffect(() => {
    const updateFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      const [, typePart] = hash.split("&");
      const selectedHash = typePart?.split("=")[1] || "products";

      const matchedItem = listItems.find((item) => item.hash === selectedHash);
      if (matchedItem) {
        setActiveItems(matchedItem.id);
        setType(selectedHash);
      } else {
        setActiveItems(1);
        setType("products");
        window.location.hash = "favoritess&type=products";
      }
    };

    updateFromHash();
    window.addEventListener("hashchange", updateFromHash);

    return () => window.removeEventListener("hashchange", updateFromHash);
  }, []);

  const handleClick = (item: (typeof listItems)[0], index: number) => {
    setActiveItems(item.id);
    updateHash(item.hash);
    tabRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  return (
    <div className="px-7 max-md:px-4">
      <div className="mt-9 max-md:mt-3 mx-auto w-fit max-md:w-full">
        <div className="max-md:overflow-x-auto max-md:px-4 max-md:-mx-4 hide-scrollbar">
          <div className="flex flex-nowrap items-center border border-lightGrayBlue2 rounded-lg p-2 max-md:p-2 space-x-2 max-md:space-x-1 w-fit max-md:w-max max-md:mx-auto">
            {listItems.map((item, index) => (
              <div
                key={item.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                onClick={() => handleClick(item, index)}
                className="relative"
              >
                {activeItems === item.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 z-0 rounded-lg bg-customBlue border border-turquoise"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
                <p
                  className={`py-2 px-9 max-md:px-4 cursor-pointer font-light relative z-10 max-md:text-sm ${
                    activeItems === item.id
                      ? "font-medium text-turquoise"
                      : "text-customGray"
                  }`}
                >
                  {item.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4">{type === "products" && <Product />}</div>
      <div className="mt-4">{type === "lists" && <FaivoriteList />}</div>
      <div className="mt-4">{type === "creators" && <FavoritCreator />}</div>

      <div className="mt-4">
        {type === "publishers" && <FavoriteProducer />}
      </div>
    </div>
  );
}
