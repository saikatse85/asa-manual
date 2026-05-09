"use client";

import Link from "next/link";
import { BookOpen, Users, Briefcase, FileText } from "lucide-react";

export default function Home() {
  const categories = [
    {
      name: "Accounts",
      icon: BookOpen,
      description:
        "Financial circulars, budgets, and accounting policies.",
      color: "text-blue-600",
      bg: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      name: "HR",
      icon: Users,
      description:
        "Human resources, leave policies, and employee guidelines.",
      color: "text-green-600",
      bg: "bg-green-100 dark:bg-green-900/30",
    },
    {
      name: "Operation",
      icon: Briefcase,
      description:
        "Operational workflows, branch management, and logistics.",
      color: "text-purple-600",
      bg: "bg-purple-100 dark:bg-purple-900/30",
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6 md:p-12 transition-colors duration-200">
      <div className="max-w-5xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4 transition-colors duration-200">
            Welcome to Circular Hub
          </h1>

          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto transition-colors duration-200">
            Your centralized portal for accessing, managing, and searching all
            organizational circulars and guidelines.
          </p>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((cat) => (
            <Link key={cat.name} href={`/category/${cat.name}`}>
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 dark:border-gray-700 p-8 h-full flex flex-col group cursor-pointer">
                <div
                  className={`${cat.bg} w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-200`}
                >
                  <cat.icon className={`h-8 w-8 ${cat.color}`} />
                </div>

                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 transition-colors duration-200">
                  {cat.name}
                </h2>

                <p className="text-gray-600 dark:text-gray-400 flex-1 transition-colors duration-200">
                  {cat.description}
                </p>

                <div className="mt-6 text-sm font-medium text-blue-600 dark:text-blue-400 flex items-center transition-colors duration-200">
                  Browse category
                  <span className="ml-1 group-hover:translate-x-1 transition-transform duration-200">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Search Section */}
        <div className="mt-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 md:flex items-center justify-between transition-colors duration-200">
          <div className="md:w-2/3">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2 transition-colors duration-200">
              <FileText className="text-blue-500" />
              Need to find something specific?
            </h3>

            <p className="text-gray-600 dark:text-gray-400 transition-colors duration-200">
              Use the robust search functionality to find circulars by number,
              date, topic, or keyword within the content.
            </p>
          </div>

          <div className="mt-6 md:mt-0 md:w-1/3 flex justify-end">
            <Link
              href="/search"
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm w-full md:w-auto"
            >
              Start Searching
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}