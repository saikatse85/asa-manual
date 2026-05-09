"use client";

import { ChevronDown, ChevronRight } from "lucide-react";

export default function CircularYearSidebar({
  groups,
  openYear,
  onToggleYear,
  onSelectBase,
  selectedBase,
}) {
  return (
    <aside className="w-72 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-[calc(100vh-4rem)] overflow-y-auto p-4 hidden xl:block transition-colors duration-200">
      <div className="mb-6 px-2">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          By Year
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Select a base circular number.
        </p>
      </div>

      <nav className="space-y-3">
        {groups.map((group) => {
          const isOpen = openYear === group.year;

          return (
            <div
              key={group.year}
              className="rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden bg-gray-50 dark:bg-gray-950"
            >
              {/* YEAR HEADER (UNCHANGED) */}
              <button
                type="button"
                onClick={() => onToggleYear(group.year)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-gray-800 dark:text-gray-100 bg-white dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <span>{group.year}</span>
                {isOpen ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>

              {/* BASE LIST ONLY */}
              {isOpen && (
                <div className="divide-y divide-gray-200 dark:divide-gray-800">
                  {group.bases.map((item) => {
                    const isActive = selectedBase === item.base;

                    return (
                      <button
                        key={item.base}
                        type="button"
                        onClick={() =>
                          onSelectBase(item.base, item.circulars)
                        }
                        className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                          isActive
                            ? "bg-blue-600 text-white"
                            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="truncate">{item.base}</span>
                          <span className="text-xs text-gray-400">
                            {item.circulars.length}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}