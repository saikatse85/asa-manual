import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Hash,
  Bookmark,
} from "lucide-react";

async function getCircular(id) {
  try {
    const { db } = await connectToDatabase();
    const circular = await db
      .collection("circulars")
      .findOne({ _id: new ObjectId(id) });

    if (circular) {
      circular._id = circular._id.toString();
    }

    return circular;
  } catch (error) {
    return null;
  }
}

export default async function CircularPage({ params }) {
  const { id } = await params;
  const circular = await getCircular(id);

  if (!circular) {
    notFound();
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-4 md:p-8 transition-colors duration-200">
      <div className="max-w-4xl mx-auto">
        <Link
          href={`/category/${encodeURIComponent(
            circular.mainMenu
          )}`}
          className="inline-flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 mb-6 transition-colors"
        >
          <ArrowLeft size={16} className="mr-1" />
          Back to {circular.mainMenu}
        </Link>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors duration-200">
          {/* Header */}
          <div className="bg-blue-600 px-6 py-8 md:px-10 text-white">
            <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-blue-100 mb-4">
              <span className="flex items-center">
                <Hash size={16} className="mr-1" />
                {circular.circularNo}
              </span>

              <span>•</span>

              <span className="flex items-center">
                <Calendar size={16} className="mr-1" />
                {circular.date} ({circular.year})
              </span>

              <span>•</span>

              <span className="flex items-center">
                <Bookmark size={16} className="mr-1" />
                {circular.subMenu}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold leading-tight">
              {circular.topic}
            </h1>
          </div>

          {/* Content */}
          <div className="p-6 md:p-10">
            <div className="prose prose-blue dark:prose-invert max-w-none">
              <div className="flex items-start gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-gray-700 transition-colors">
                <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg hidden sm:block transition-colors">
                  <FileText className="h-6 w-6 text-gray-500 dark:text-gray-300" />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white m-0 transition-colors">
                    Circular Content
                  </h3>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 transition-colors">
                    Full text of the guideline/policy.
                  </p>
                </div>
              </div>

              <div className="text-gray-800 dark:text-gray-300 whitespace-pre-wrap leading-relaxed text-base transition-colors">
                {circular.content}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}