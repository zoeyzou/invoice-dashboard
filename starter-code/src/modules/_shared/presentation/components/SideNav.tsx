"use client";

import Image from "next/image";
import Link from "next/link";
import { useTheme } from "../hooks/use-theme";
import { cn } from "~/lib/utils";

const SIDEBAR_BG = "bg-[#1E2139]";

export function SideNav() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen w-[72px] sm:w-[80px] flex-col items-center rounded-r-[20px] md:w-[103px]",
        SIDEBAR_BG
      )}
      aria-label="Side navigation"
    >
      {/* Logo */}
      <Link
        href="/invoices"
        className="flex h-[72px] w-full items-center justify-center rounded-r-[20px] bg-[#7C5DFA] md:h-[80px] md:w-[103px]"
        aria-label="Invoices home"
      >
        <Image
          src="/assets/logo.svg"
          alt=""
          width={40}
          height={40}
          className="h-8 w-8 md:h-10 md:w-10"
        />
      </Link>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Theme toggle + Avatar */}
      <div className="flex w-full flex-col items-center gap-6 pb-6">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/5 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/30 focus:ring-offset-2 focus:ring-offset-[#1E2139]"
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? (
            <Image
              src="/assets/icon-sun.svg"
              alt=""
              width={20}
              height={20}
              className="opacity-80"
            />
          ) : (
            <Image
              src="/assets/icon-moon.svg"
              alt=""
              width={20}
              height={20}
              className="opacity-80"
            />
          )}
        </button>
        <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-white/10">
          <Image
            src="/assets/image-avatar.jpg"
            alt="User avatar"
            width={40}
            height={40}
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </aside>
  );
}
