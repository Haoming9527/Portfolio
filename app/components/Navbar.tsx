"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";
import { ContactTrigger } from "./ContactTrigger";
import { navigationItems } from "@/app/lib/navigation";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

export function Navbar() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav role="navigation" className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-gray-100 dark:bg-gray-950/90 dark:border-gray-800">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo/Brand */}
          <div className="flex items-center">
            <Link
              href="/"
              aria-label="Shen Haoming home"
              className="group flex items-center space-x-3 transition-all duration-200 hover:no-underline"
            >
              <div className="relative">
                <div className="h-10 w-10 rounded-lg bg-white dark:bg-black border-2 border-gray-300 dark:border-gray-700 flex items-center justify-center group-hover:scale-110 transition-transform duration-200 shadow-sm group-hover:shadow-md overflow-hidden">
                  <Image
                    src="/icon_light.png"
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 object-contain dark:hidden"
                  />
                  <Image
                    src="/icon_dark.png"
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 object-contain hidden dark:block"
                  />
                </div>
                <div className="absolute -inset-1 bg-gray-400/20 dark:bg-gray-600/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              </div>
              <div className="hidden sm:block">
                <span className="text-xl font-semibold tracking-tight text-gray-900 dark:text-white">
                  Shen{" "}
                  <span className="font-bold text-primary">
                    Haoming
                  </span>
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-8">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={cn(
                  "relative text-sm font-semibold transition-all duration-200 hover:text-gray-900 dark:hover:text-white group tracking-wide hover:no-underline",
                  mounted && pathname === item.href
                    ? "text-gray-900 dark:text-white"
                    : "text-gray-600 dark:text-gray-400"
                )}
              >
                {item.name}
                {mounted && pathname === item.href && (
                  <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-primary rounded-full"></span>
                )}
                <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-primary/70 rounded-full transition-all duration-200 group-hover:w-full"></span>
              </Link>
            ))}
          </div>

          {/* Right side - Theme toggle, Contact button and mobile menu */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <ThemeToggle />

            <div className="hidden sm:block">
              <ContactTrigger />
            </div>

            {/* Mobile menu */}
            <div className="lg:hidden">
              <MobileMenu />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
