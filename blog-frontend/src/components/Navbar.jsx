import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const nav = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return null;

  const logout = () => {
    localStorage.clear();
    nav("/login");
  };

  return (
    <nav className="bg-gradient-to-r from-purple-700 to-pink-600 px-6 py-4 flex flex-wrap gap-6 justify-between items-center shadow">
      <span className="text-xl font-bold text-white drop-shadow">🚀 BLOG PLATFORM</span>
      <div className="flex gap-5 items-center text-lg">
        <Link to="/home" className="text-white hover:underline">All Posts</Link>
        <Link to="/create" className="text-white hover:underline">Create Post</Link>
        <Link to="/dashboard" className="text-white hover:underline">Dashboard</Link>
        <Link to="/profile" className="text-white hover:underline">Profile</Link>
        <button
          onClick={logout}
          className="bg-white shadow px-3 py-1 rounded text-pink-700 font-semibold hover:bg-pink-50"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
