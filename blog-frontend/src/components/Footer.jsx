import React from "react";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-purple-200 via-pink-100 to-yellow-100 text-gray-700  shadow">
      <div className="max-w-6xl mx-auto px-6 py-4 text-center text-sm">
        © {new Date().getFullYear()} MERN Blog. All rights reserved.
      </div>
    </footer>
  );
}
