"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const { data: session, status } = useSession();
  const [theme, setTheme] = useState("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Initialize theme from session
  useEffect(() => {
    if (status === "authenticated" && session?.user?.themePreference) {
      setTheme(session.user.themePreference);
    }
  }, [session, status]);

  // Apply theme class to HTML element
  useEffect(() => {
    if (!mounted) return;
    
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme, mounted]);

  const toggleTheme = async () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);

    // If user is authenticated, save preference to MongoDB
    if (status === "authenticated") {
      try {
        await fetch("/api/users/theme", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ themePreference: newTheme }),
        });
      } catch (error) {
        console.error("Failed to save theme preference:", error);
      }
    }
  };

  if (!mounted) {
    // Prevent hydration mismatch by not rendering anything theme-dependent until mounted
    // However, to avoid blinking completely blank page, we just render children 
    // with a default "light" state that matches server render.
    return (
      <ThemeContext.Provider value={{ theme: "light", toggleTheme: () => {} }}>
        {children}
      </ThemeContext.Provider>
    );
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
