'use client'
import React from "react";
import ArrowLeftBread from "./icons/ArrowLeftBread";
import Link from "next/link";
import { useSettings } from "@/context/SettingsContext";
import getKey from "@/utils/helper/getKey";
import { usePathname } from "next/navigation";

interface BreadcrumbItem {
  href?: string;
  label: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  showMobile?: boolean;
}

export default function Breadcrumb({ items, showMobile = true }: BreadcrumbProps) {
  const { settings } = useSettings();
  const pathname = usePathname();

  if (!settings || !settings.data || !Array.isArray(settings.data)) {
    return null;
  }

  const siteTitle = getKey(settings.data, "title")?.value || "خانه";
  const isMag = pathname.startsWith("/mag"); // بررسی مسیر

  const allItems: BreadcrumbItem[] = [
    {
      href: isMag ? "/mag" : "/",
      label: isMag ? "خانه " : siteTitle, // 👈 متن شرطی اینجاست
    },
    ...items,
  ];

  return (
    <div className={`${!showMobile && "max-md:hidden"}`}>
      <nav className="pt-4 flex items-center font-light text-sm text-customGray">
        {allItems.map((item, index) => (
          <div key={index} className="flex items-center min-w-0">
            {item.href !== undefined ? (
              <Link href={item.href} className="truncate max-w-[160px] whitespace-nowrap overflow-hidden">{item.label}</Link>
            ) : (
              <span className="text-gray-500 truncate max-w-[160px] whitespace-nowrap overflow-hidden">{item.label}</span>
            )}
            {index < allItems.length - 1 && <ArrowLeftBread />}
          </div>
        ))}
      </nav>
    </div>
  );
}
