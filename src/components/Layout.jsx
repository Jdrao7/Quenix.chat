import React from "react";
import { Link, Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100 text-slate-800 font-sans">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex justify-between items-center px-6 py-3">
          <h1 className="text-xl font-semibold text-slate-700">MuseAI Chatbot</h1>
          <div className="flex gap-5 text-sm">
            <Link className="hover:text-indigo-600 transition-colors" to="/">Chat</Link>
            <Link className="hover:text-indigo-600 transition-colors" to="/about">About</Link>
            <Link className="hover:text-indigo-600 transition-colors" to="/help">Help</Link>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} MuseAI. All rights reserved.
      </footer>
    </div>
  );
}
