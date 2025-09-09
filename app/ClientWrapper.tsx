"use client";

import { usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CreatePassword from "@/components/CreatePassword";
import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer/Footer";
import { Toaster } from "react-hot-toast";
import { UserProvider } from "../context/UserContext";
import { TotalItemsProvider } from "../context/ContextCartShop";
import { SettingsProvider } from "../context/SettingsContext";
import { AppProvider } from "../context/context";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 30,
      gcTime: 1000 * 60 * 60,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  },
});

export default function ClientWrapper({
  children,
  settings,
}: {
  children: React.ReactNode;
  settings: Record<string, unknown>;
}) {
  const pathname = usePathname();
  
  const [show, setIsShow] = useState<boolean>(true);
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const password: string =
    typeof window !== "undefined"
      ? localStorage.getItem("hasPassword") ?? ""
      : "";

  useEffect(() => {
    if (
      pathname !== "/login" &&
      show &&
      password !== "true" &&
      password != ""
    ) {
      const timer = setTimeout(() => {
        setShowCreatePassword(true);
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [pathname, show, password]);

  return (
    <QueryClientProvider client={queryClient}>
      <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
      />
      <AppProvider>
        {" "}
        {/* 👈 این Provider اضافه شده */}
        <UserProvider>
          <TotalItemsProvider>
            <SettingsProvider initialSettings={settings}>
              {pathname !== "/login" &&
                pathname !== "/shipping" &&
                pathname !== "/payment" &&
                !pathname.includes("/factor") &&
                !pathname.includes("/mag") && <Navbar />}

              {showCreatePassword && show && (
                <CreatePassword setIsShow={setIsShow} />
              )}

              <div
                className={`${
                  pathname.includes("/special") ||
                  pathname.includes("/mag") ||
                  pathname === "/"
                    ? ""
                    : "container mx-auto"
                } font-vazirmatn max-md:pb-5  ` }
              >
                {children}
                <Toaster position="bottom-left" />
              </div>

              {!pathname.includes("/profile") &&
                !pathname.includes("/login") &&
                !pathname.includes("/payment") &&
                !pathname.includes("/shipping") &&
                !pathname.includes("/factor") && <Footer />}
            </SettingsProvider>
          </TotalItemsProvider>
        </UserProvider>
      </AppProvider>
    </QueryClientProvider>
  );
}
