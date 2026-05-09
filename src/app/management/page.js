"use client";

import { useState, useEffect } from "react";
import { Loader2, FileText, Calendar, Hash } from "lucide-react";
import CircularYearSidebar from "@/components/CircularYearSidebar";

export default function ManagementPage() {
  const [groups, setGroups] = useState([]);
  const [openYear, setOpenYear] = useState(null);

  // selected base group
  const [selectedBase, setSelectedBase] = useState(null);

  // all circulars under selected base
  const [selectedCirculars, setSelectedCirculars] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ FIXED BASE EXTRACTOR
  const getBaseCode = (no = "") => {
    if (!no) return "";

    return no
      .toString()
      .trim()
      .replace(/[\s\u00A0]+/g, "")
      .replace(/[-–—]\d+$/, "");
  };

  // ✅ GROUP BY BASE
  const getBaseGroups = (groups) => {
    return groups.map((yearGroup) => {
      const map = {};

      yearGroup.circulars.forEach((c) => {
        const base = getBaseCode(c.circularNo);

        if (!map[base]) {
          map[base] = [];
        }

        map[base].push(c);
      });

      return {
        year: yearGroup.year,
        bases: Object.entries(map).map(([base, circulars]) => ({
          base,
          circulars,
        })),
      };
    });
  };

  const baseGroups = getBaseGroups(groups);

  useEffect(() => {
    const fetchGroups = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await fetch("/api/circulars/grouped");

        if (!res.ok) {
          throw new Error("Failed to load circular groups.");
        }

        const data = await res.json();

        setGroups(data.groups || []);

        if (data.groups?.length > 0) {
          const first = data.groups[0]?.circulars?.[0];

          if (first) {
            const base = getBaseCode(first.circularNo);

            const allCirculars = data.groups[0].circulars.filter(
              (c) => getBaseCode(c.circularNo) === base
            );

            setSelectedBase(base);
            setSelectedCirculars(allCirculars);
            setOpenYear(data.groups[0].year);
          }
        }
      } catch (err) {
        setError(err.message || "Could not load circular groups.");
      } finally {
        setLoading(false);
      }
    };

    fetchGroups();
  }, []);

  const handleToggleYear = (year) => {
    setOpenYear((prev) => (prev === year ? null : year));
  };

  // ✅ CLICK BASE
  const handleSelectBase = (base, circulars) => {
    setSelectedBase(base);
    setSelectedCirculars(circulars);
  };

  return (
    <div className="flex w-full h-[calc(100vh-4rem)]">
      <CircularYearSidebar
        groups={baseGroups}
        openYear={openYear}
        onToggleYear={handleToggleYear}
        onSelectBase={handleSelectBase}
        selectedBase={selectedBase}
      />

      <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6 md:p-8 transition-colors duration-200">
        <div className="max-w-6xl mx-auto">
          {/* HEADER */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Circular Management
            </h1>

            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Browse circulars by base code and view full details.
            </p>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
            </div>
          ) : error ? (
            /* ERROR */
            <div className="rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-8 text-red-700 dark:text-red-200">
              {error}
            </div>
          ) : !groups.length ? (
            /* EMPTY */
            <div className="p-10 text-center bg-white dark:bg-gray-800 rounded-2xl">
              <FileText className="mx-auto h-10 w-10 text-gray-400" />

              <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
                No circulars available
              </h2>
            </div>
          ) : (
            <div className="space-y-6">
              {/* ✅ ALL CIRCULARS UNDER BASE AS WORD PAGE */}
              {selectedCirculars.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                  {/* HEADER */}
                  <div className="bg-blue-600 px-6 py-7 text-white">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <h2 className="text-2xl font-bold">
                        {selectedBase}
                      </h2>

                      <span className="text-sm bg-white/20 px-3 py-1 rounded-full">
                        Total Circulars: {selectedCirculars.length}
                      </span>
                    </div>
                  </div>

                  {/* ALL CIRCULARS */}
                  {/* ALL CIRCULARS SORTED BY DEPARTMENT */}
<div className="p-8 md:p-10 space-y-16">
  {["HR", "Operation", "Accounts", "General"].map((department) => {
    const departmentCirculars = selectedCirculars.filter((circular) => {
      const menu = (
        circular.mainMenu ||
        circular.subMenu ||
        "General"
      ).toLowerCase();

      if (department === "HR") {
        return menu.includes("hr");
      }

      if (department === "Operation") {
        return menu.includes("operation");
      }

      if (department === "Accounts") {
        return (
          menu.includes("account") ||
          menu.includes("finance")
        );
      }

      return (
        !menu.includes("hr") &&
        !menu.includes("operation") &&
        !menu.includes("account") &&
        !menu.includes("finance")
      );
    });

    if (!departmentCirculars.length) return null;

    return (
      <div key={department}>
        {/* DEPARTMENT HEADER */}
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-[2px] flex-1 bg-gray-200 dark:bg-gray-700" />

            <h2 className="text-3xl font-bold text-gray-900 dark:text-white whitespace-nowrap">
              {department} Circulars
            </h2>

            <div className="h-[2px] flex-1 bg-gray-200 dark:bg-gray-700" />
          </div>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            Total {departmentCirculars.length} circulars
          </p>
        </div>

        {/* CIRCULARS */}
        <div className="space-y-14">
          {departmentCirculars.map((circular, index) => {
            // SPLIT CONTENT INTO PARTS
            const contentParts = circular.content
              ?.split(/\n\d+\.|\r\n\d+\./g)
              ?.filter((part) => part.trim());

            return (
              <div
                key={circular._id}
                className="border-b border-gray-200 dark:border-gray-700 pb-12 last:border-none"
              >
                {/* TOP INFO */}
                <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                  <span className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    {circular.circularNo}
                  </span>

                  <span className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {circular.date} ({circular.year})
                  </span>
                </div>

                {/* TITLE */}
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  {index + 1}. {circular.topic}
                </h2>

                {/* MENU INFO */}
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
                  {circular.subMenu || "General"} ·{" "}
                  {circular.mainMenu || "Operation"}
                </p>

                {/* CONTENT PARTS */}
                <div className="space-y-8">
                  {contentParts.length > 1 ? (
                    contentParts.map((part, partIndex) => (
                      <div
                        key={partIndex}
                        className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-6"
                      >
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                          Part {partIndex + 1}
                        </h3>

                        <div className="prose prose-blue dark:prose-invert max-w-none">
                          <p className="whitespace-pre-wrap leading-relaxed text-gray-700 dark:text-gray-300">
                            {part.trim()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="prose prose-blue dark:prose-invert max-w-none">
                      <p className="whitespace-pre-wrap leading-relaxed text-gray-700 dark:text-gray-300">
                        {circular.content}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  })}
</div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}