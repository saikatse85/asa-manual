"use client";

import { useState, useEffect, use } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import {
  Loader2,
  FileText,
  Calendar,
  ChevronRight,
} from "lucide-react";

export default function CategoryPage({ params }) {
  const { category } = use(params);
  const decodedCategory = decodeURIComponent(category);

  const searchParams = useSearchParams();
  const subMenuQuery = searchParams.get("submenu");

  const [circulars, setCirculars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [subMenus, setSubMenus] = useState([]);

  useEffect(() => {
    const fetchCirculars = async () => {
      setLoading(true);

      try {
        let url = `/api/circulars?category=${encodeURIComponent(
          decodedCategory
        )}`;

        if (subMenuQuery) {
          url += `&submenu=${encodeURIComponent(subMenuQuery)}`;
        }

        const res = await fetch(url);

        if (res.ok) {
          const data = await res.json();

          setCirculars(data.circulars);

          // Extract unique submenus for sidebar
          if (!subMenuQuery) {
            const uniqueSubMenus = [
              ...new Set(data.circulars.map((c) => c.subMenu)),
            ];

            setSubMenus(uniqueSubMenus);
          }
        } else {
          setError("Failed to fetch circulars.");
        }
      } catch (err) {
        setError("An error occurred.");
      } finally {
        setLoading(false);
      }
    };

    fetchCirculars();
  }, [decodedCategory, subMenuQuery]);

  return (
    <div className="flex w-full h-[calc(100vh-4rem)]">
      <Sidebar
        category={decodedCategory}
        subMenus={subMenus}
      />

      <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6 md:p-8 transition-colors duration-200">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white capitalize transition-colors duration-200">
              {decodedCategory} Circulars
            </h1>

            {subMenuQuery && (
              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mt-2 transition-colors duration-200">
                <span>{decodedCategory}</span>

                <ChevronRight
                  size={14}
                  className="mx-1"
                />

                <span className="font-medium text-gray-700 dark:text-gray-300 transition-colors duration-200">
                  {subMenuQuery}
                </span>
              </div>
            )}
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
            </div>
          ) : error ? (
            /* Error */
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-md border border-red-200 dark:border-red-800 transition-colors duration-200">
              {error}
            </div>
          ) : circulars.length === 0 ? (
            /* Empty State */
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center transition-colors duration-200">
              <div className="mx-auto h-16 w-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4 transition-colors duration-200">
                <FileText className="h-8 w-8 text-gray-400 dark:text-gray-300" />
              </div>

              <h3 className="text-lg font-medium text-gray-900 dark:text-white transition-colors duration-200">
                No circulars found
              </h3>

              <p className="mt-1 text-gray-500 dark:text-gray-400 transition-colors duration-200">
                {subMenuQuery
                  ? "There are currently no circulars in this sub-menu."
                  : "There are currently no circulars in this category."}
              </p>
            </div>
          ) : (
            /* Circular List */
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors duration-200">
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {circulars.map((circular) => (
                  <li
                    key={circular._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                  >
                    <Link
                      href={`/circular/${circular._id}`}
                      className="block p-6"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 transition-colors duration-200">
                          {circular.circularNo}
                        </span>

                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
                          <Calendar
                            size={14}
                            className="mr-1"
                          />

                          {circular.date}
                        </div>
                      </div>

                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 transition-colors duration-200">
                        {circular.topic}
                      </h4>

                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 transition-colors duration-200">
                        {circular.content}
                      </p>

                      <div className="mt-3 text-sm font-medium text-blue-600 dark:text-blue-400 flex items-center transition-colors duration-200">
                        Read full circular

                        <ChevronRight
                          size={16}
                          className="ml-1"
                        />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}