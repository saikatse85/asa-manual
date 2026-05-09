import { Inter } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Asa Circular Management System",
  icons: {
    icon: "/logo.png",
  },
  description: "Internal system for managing and viewing circulars.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col bg-white dark:bg-gray-900 text-black dark:text-white transition-colors duration-200`}>
        <AuthProvider>
          <ThemeProvider attribute="class"
            defaultTheme="dark"
            enableSystem={false}>
            <Navbar />
            <div className="flex flex-1 overflow-hidden">
              {children}
            </div>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
