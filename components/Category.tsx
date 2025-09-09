"use client";
import React, { useState, useEffect } from "react";

interface MenuItem {
  id?: number;
  text: string;
  link: string;
  icon?: string;
  children?: MenuItem[];
}

interface CategoryProps {
  menuItems: MenuItem[];
}

const Category: React.FC<CategoryProps> = ({ menuItems }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [activeMenu, setActiveMenu] = useState<MenuItem | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsCollapsed(true);
      } else if (currentScrollY < lastScrollY) {
        setIsCollapsed(false);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <div
      onMouseLeave={() => setActiveMenu(null)}
      className={`w-full fixed top-16 left-0 z-50 transition-all duration-300 ease-in-out max-lg:hidden ${
        isCollapsed ? "max-h-0 opacity-0 overflow-hidden" : "max-h-screen opacity-100"
      }`}
    >
      {/* نوار منوی اصلی */}
      <div className="w-full bg-lightBlueGray shadow-lg">
        <div className="container mx-auto h-[52px] border-t border-b border-t-lightGrayBlue border-b-aquaBlue">
          <ul className="flex items-center h-full">
            {menuItems.map((item, index) => (
              <li
                key={index}
                onMouseEnter={() => setActiveMenu(item.children ? item : null)}
                className={`relative px-6 text-charcoal text-sm font-light border-lightGrayBlue2 cursor-pointer flex items-center h-full hover:text-aquaBlue hover:scale-105 transition-all duration-300 ease-in-out ${
                  index !== menuItems.length - 1 ? "border-l" : ""
                }`}
              >
                <a href={item.link} target="_blank" className="flex items-center">
                  <span
                    className="ml-2 w-3 h-5 flex items-center justify-center text-customGray"
                    dangerouslySetInnerHTML={{ __html: item.icon ?? "" }}
                  />
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {activeMenu && activeMenu.children && (
        <div className="w-full bg-white border-t border-b border-aquaBlue shadow-md py-8 container px-6 ">
          <div className="  flex flex-wrap flex-col gap-4">
            <a
              href={activeMenu.link}
              target="_blank"
              rel="noopener noreferrer"
              className="font-light text-[#3C4043] hover:text-aquaBlue transition cursor-pointer flex items-center"
            >
              همه محصولات {activeMenu.text}
              <span className="mr-1">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M11.4492 11.7344C11.3438 11.8398 11.2031 11.875 11.0625 11.875C10.8867 11.875 10.7461 11.8398 10.6406 11.7344L1.5 2.55859V9.0625C1.5 9.37891 1.21875 9.625 0.9375 9.625C0.621094 9.625 0.375 9.37891 0.375 9.0625V1.1875C0.375 0.90625 0.621094 0.625 0.902344 0.625H8.77734C9.09375 0.625 9.33984 0.871094 9.33984 1.1875C9.33984 1.50391 9.09375 1.75 8.8125 1.75H2.27344L11.4492 10.9258C11.6602 11.1367 11.6602 11.5234 11.4492 11.7344Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
            </a>

            {activeMenu.children.map((child, idx) => (
              <a
                key={idx}
                href={child.link}
                target="_blank"
                rel="noopener noreferrer"
                className="font-light text-[#3C4043] hover:text-aquaBlue transition"
              >
                {child.text}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Category;