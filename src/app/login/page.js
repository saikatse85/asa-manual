"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { LogIn, Loader2, CheckCircle2 } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRegistered = searchParams.get("registered");
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const { theme, toggleTheme } = useTheme();

  const [formData, setFormData] = useState({
    userId: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        userId: formData.userId,
        password: formData.password,
        callbackUrl,
      });

      if (res?.error) {
        setError(res.error);
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setError("An error occurred during login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-full w-full flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200 ${theme === "dark"
        ? "bg-gray-900"
        : "bg-gray-50"
        }`}
    >
      <div
        className={`max-w-md w-full space-y-8 p-10 rounded-xl shadow-lg border transition-colors duration-200 ${theme === "dark"
          ? "bg-gray-800 border-gray-700"
          : "bg-white border-gray-100"
          }`}
      >
        <div>
          <div
            className={`mx-auto h-12 w-12 rounded-full flex items-center justify-center ${theme === "dark"
              ? "bg-blue-900/30"
              : "bg-blue-100"
              }`}
          >
            <img
              src="https://i.ibb.co.com/DfGJz4xf/logo.png"
              alt="logo"
              width={60}
              height={60}
              className="rounded-lg"
            />
          </div>

          <h2
            className={`mt-6 text-center text-3xl font-extrabold ${theme === "dark"
              ? "text-white"
              : "text-gray-900"
              }`}
          >
            Sign in to your account
          </h2>

          <p
            className={`mt-2 text-center text-sm ${theme === "dark"
              ? "text-gray-400"
              : "text-gray-600"
              }`}
          >
            Or{" "}
            <Link
              href="/register"
              className={`font-medium ${theme === "dark"
                ? "text-blue-400 hover:text-blue-300"
                : "text-blue-600 hover:text-blue-500"
                }`}
            >
              create a new account
            </Link>
          </p>
        </div>

        {isRegistered && (
          <div
            className={`px-4 py-3 rounded-md text-sm flex items-start gap-3 border ${theme === "dark"
              ? "bg-green-900/20 border-green-800 text-green-400"
              : "bg-green-50 border-green-200 text-green-700"
              }`}
          >
            <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />

            <div>
              <p className="font-medium">
                Registration successful!
              </p>

              <p>
                You can now sign in with your credentials.
              </p>
            </div>
          </div>
        )}

        <form
          className="mt-8 space-y-6"
          onSubmit={handleSubmit}
        >
          {error && (
            <div
              className={`px-4 py-3 rounded-md text-sm border ${theme === "dark"
                ? "bg-red-900/20 border-red-800 text-red-400"
                : "bg-red-50 border-red-200 text-red-600"
                }`}
            >
              {error}
            </div>
          )}

          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label
                htmlFor="userId"
                className={`block text-sm font-medium ${theme === "dark"
                  ? "text-gray-300"
                  : "text-gray-700"
                  }`}
              >
                Employee ID (User ID)
              </label>

              <input
                id="userId"
                name="userId"
                type="text"
                required
                placeholder="e.g. 10000"
                value={formData.userId}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    userId: e.target.value,
                  })
                }
                className={`appearance-none rounded-md relative block w-full px-3 py-2 border placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm mt-1 transition-colors ${theme === "dark"
                  ? "border-gray-600 bg-gray-700 text-white placeholder-gray-400"
                  : "border-gray-300 bg-white text-gray-900"
                  }`}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className={`block text-sm font-medium ${theme === "dark"
                  ? "text-gray-300"
                  : "text-gray-700"
                  }`}
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    password: e.target.value,
                  })
                }
                className={`appearance-none rounded-md relative block w-full px-3 py-2 border placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm mt-1 transition-colors ${theme === "dark"
                  ? "border-gray-600 bg-gray-700 text-white placeholder-gray-400"
                  : "border-gray-300 bg-white text-gray-900"
                  }`}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="animate-spin h-5 w-5 text-white" />
              ) : (
                "Sign in"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}