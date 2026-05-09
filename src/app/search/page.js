"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  Search as SearchIcon,
  FileText,
  Calendar,
  ChevronRight,
} from "lucide-react";

function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      if (!q.trim()) {
        setResults([]);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const res = await fetch(
          `/api/circulars/search?q=${encodeURIComponent(q)}`
        );

        if (res.ok) {
          const data = await res.json();
          setResults(data.circulars);
        } else {
          setError("Failed to fetch search results.");
        }
      } catch (err) {
        setError("An error occurred during search.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [q]);

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6 md:p-12 transition-colors duration-200">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 transition-colors">
            <SearchIcon className="h-8 w-8 text-blue-600" />
            Search Results
          </h1>

          <p className="text-gray-600 dark:text-gray-400 mt-2 transition-colors">
            {q
              ? `Showing results for "${q}"`
              : "Enter a search term to find circulars."}
          </p>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
          </div>
        ) : error ? (
          /* Error */
          <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-md border border-red-200 dark:border-red-800 transition-colors">
            {error}
          </div>
        ) : !q.trim() ? (
          /* Empty search state */
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center transition-colors">
            <SearchIcon className="h-12 w-12 text-gray-300 dark:text-gray-500 mx-auto mb-4" />

            <h3 className="text-lg font-medium text-gray-900 dark:text-white transition-colors">
              Start searching
            </h3>

            <p className="mt-1 text-gray-500 dark:text-gray-400 transition-colors">
              Use the search bar in the navigation to find specific circulars.
            </p>
          </div>
        ) : results.length === 0 ? (
          /* No results */
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center transition-colors">
            <FileText className="h-12 w-12 text-gray-300 dark:text-gray-500 mx-auto mb-4" />

            <h3 className="text-lg font-medium text-gray-900 dark:text-white transition-colors">
              No results found
            </h3>

            <p className="mt-1 text-gray-500 dark:text-gray-400 transition-colors">
              We couldn't find anything matching "{q}". Try adjusting your
              search terms.
            </p>
          </div>
        ) : (
          /* Results list */
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
            <div className="p-4 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-500 dark:text-gray-300 transition-colors">
              Found {results.length} result
              {results.length !== 1 ? "s" : ""}
            </div>

            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {results.map((circular) => (
                <li
                  key={circular._id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <Link
                    href={`/circular/${circular._id}`}
                    className="block p-6"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 transition-colors">
                        {circular.circularNo}
                      </span>

                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 transition-colors">
                        {circular.mainMenu}
                      </span>

                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 ml-auto transition-colors">
                        <Calendar size={14} className="mr-1" />
                        {circular.date}
                      </div>
                    </div>

                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 transition-colors">
                      {circular.topic}
                    </h4>

                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 transition-colors">
                      {circular.content}
                    </p>

                    <div className="mt-3 text-sm font-medium text-blue-600 dark:text-blue-400 flex items-center transition-colors">
                      View circular
                      <ChevronRight size={16} className="ml-1" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex justify-center items-center h-full">
          <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}