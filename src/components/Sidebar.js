"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChevronRight } from "lucide-react";

export default function Sidebar({ category, subMenus }) {
  const pathname = usePathname();

  if (!subMenus || subMenus.length === 0) {
    return (
      <div className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-full p-4 hidden md:block transition-colors duration-200">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No sub-menus available.
        </p>
      </div>
    );
  }

  return (
    <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-[calc(100vh-4rem)] overflow-y-auto hidden md:block sticky top-16 transition-colors duration-200">
      <div className="p-4 border-b border-gray-100 dark:border-gray-800">
        <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 transition-colors">
          <BookOpen size={20} className="text-blue-600 dark:text-blue-400" />
          {category}
        </h2>
      </div>

      <nav className="p-2 space-y-1">
        {subMenus.map((subMenu, idx) => {
          // Construct the URL to filter by category and submenu
          const href = `/category/${category}?submenu=${encodeURIComponent(
            subMenu
          )}`;

          return (
            <Link
              key={idx}
              href={href}
              className="group flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors"
            >
              <span className="truncate">{subMenu}</span>

              <ChevronRight
                size={16}
                className="text-gray-400 dark:text-gray-500 group-hover:text-blue-500 dark:group-hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity"
              />
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}