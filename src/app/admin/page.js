"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { PlusCircle, Loader2, Save, AlertCircle, Users } from "lucide-react";

export default function AdminPanel() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState("circulars");

  // Circular Form State
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    year: new Date().getFullYear().toString(),
    mainMenu: "Operation", // Default section for circulars
    subMenu: "General",
    topic: "",
    content: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Users State
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userMessage, setUserMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    // Redirect if not admin (handled by middleware but double-checking)
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin");
    } else if (status === "authenticated" && session?.user?.role !== "Admin" && session?.user?.role !== "admin") {
      router.push("/");
    }
  }, [status, session, router]);

  useEffect(() => {
    if (activeTab === "users" && users.length === 0) {
      fetchUsers();
    }
  }, [activeTab]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (res.ok) {
        setUsers(data.users);
      }
    } catch (e) {
      setUserMessage({ type: "error", text: "Failed to load users" });
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUserMessage({ type: "", text: "" });
    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, role: newRole }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserMessage({ type: "success", text: data.message });
        setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
      } else {
        setUserMessage({ type: "error", text: data.message });
      }
    } catch (e) {
      setUserMessage({ type: "error", text: "Failed to update role" });
    }
  };

  if (status === "loading" || status === "unauthenticated" || (session?.user?.role !== "Admin" && session?.user?.role !== "admin")) {
    return (
      <div className="flex-1 flex justify-center items-center h-full bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        <Loader2 className="animate-spin h-8 w-8 text-blue-600 dark:text-blue-400" />
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("/api/circulars", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: "success", text: `Circular added successfully as ${data.circular.circularNo}` });
        setFormData({
          date: new Date().toISOString().split("T")[0],
          year: new Date().getFullYear().toString(),
          mainMenu: "Operation",
          subMenu: "General",
          topic: "",
          content: "",
        });
      } else {
        setMessage({ type: "error", text: data.message || "Failed to add circular." });
      }
    } catch (error) {
      setMessage({ type: "error", text: "An unexpected error occurred." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-4 md:p-8 transition-colors duration-200">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex items-center gap-3">
          <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-lg">
            <PlusCircle className="h-8 w-8 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage circulars and user roles.</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 mb-6 flex gap-4">
          <button
            onClick={() => setActiveTab("circulars")}
            className={`py-2 px-4 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "circulars"
                ? "border-purple-500 text-purple-600 dark:text-purple-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            Manage Circulars
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`py-2 px-4 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "users"
                ? "border-purple-500 text-purple-600 dark:text-purple-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            Manage Users
          </button>
        </div>

        {/* Circular Tab Content */}
        {activeTab === "circulars" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors duration-200">
            {message.text && (
              <div className={`m-6 p-4 rounded-md flex items-start gap-3 ${message.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-400'}`}>
                <AlertCircle className={`h-5 w-5 ${message.type === 'success' ? 'text-green-500' : 'text-red-500'} mt-0.5`} />
                <p className="font-medium">{message.text}</p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label htmlFor="year" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Year</label>
                  <select
                    id="year"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm rounded-md border transition-colors"
                  >
                    <option value={new Date().getFullYear().toString()}>{new Date().getFullYear()}</option>
                    <option value={(new Date().getFullYear() - 1).toString()}>{new Date().getFullYear() - 1}</option>
                    <option value={(new Date().getFullYear() - 2).toString()}>{new Date().getFullYear() - 2}</option>
                    <option value={(new Date().getFullYear() - 3).toString()}>{new Date().getFullYear() - 3}</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="topic" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                  <input
                    type="text"
                    id="topic"
                    name="topic"
                    value={formData.topic}
                    onChange={handleChange}
                    placeholder="Enter the circular title"
                    required
                    className="mt-1 block w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm transition-colors"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="content" className="block text-sm font-medium text-gray-700 dark:text-gray-300">PDF / Content</label>
                  <textarea
                    id="content"
                    name="content"
                    rows={10}
                    value={formData.content}
                    onChange={handleChange}
                    placeholder="Paste the circular details or PDF reference here..."
                    required
                    className="mt-1 block w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm transition-colors"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/50 p-4 border border-blue-100 dark:border-blue-800 text-sm text-blue-700 dark:text-blue-200">
                Circular numbers are generated automatically in the format <span className="font-semibold">ca-XXX/YYYY</span> when you submit.
              </div>

              <div className="pt-5 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-70 transition-colors"
                >
                  {loading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />}
                  {loading ? "Saving..." : "Save Circular"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Users Tab Content */}
        {activeTab === "users" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors duration-200">
            <div className="p-6 md:p-8">
              {userMessage.text && (
                <div className={`mb-6 p-4 rounded-md flex items-start gap-3 ${userMessage.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-400'}`}>
                  <AlertCircle className={`h-5 w-5 ${userMessage.type === 'success' ? 'text-green-500' : 'text-red-500'} mt-0.5`} />
                  <p className="font-medium">{userMessage.text}</p>
                </div>
              )}

              {loadingUsers ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="animate-spin h-8 w-8 text-blue-600 dark:text-blue-400" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-900/50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">User ID</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created At</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {users.map((user) => (
                        <tr key={user._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                            {user.userId}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                            {user.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <select
                              value={user.role}
                              onChange={(e) => handleRoleChange(user._id, e.target.value)}
                              disabled={user.userId === session?.user?.userId}
                              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm rounded-md border disabled:opacity-50 transition-colors"
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                              <option value="Admin">Admin (Legacy)</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
