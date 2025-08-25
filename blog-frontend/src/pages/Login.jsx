import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API } from "../api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const nav = useNavigate();

  const login = async () => {
    try {
      const res = await axios.post(`${API}/api/auth/login`, form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      nav("/home");
    } catch {
      alert("Invalid credentials!");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-400 to-blue-600 flex items-center justify-center flex-col p-4">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 drop-shadow">
        Blog Platform
      </h1>
      <div className="bg-white p-8 rounded-lg shadow-xl w-[350px]">
        <h2 className="text-2xl text-center font-bold text-purple-700 mb-6">Login</h2>
        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 mb-3 rounded"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <div className="relative mb-4">
          <input
            type={showPw ? "text" : "password"}
            placeholder="Password"
            className="w-full border p-2 pr-10 rounded"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button
            type="button"
            className="absolute top-2 right-2 text-gray-500"
            onClick={() => setShowPw((v) => !v)}
            tabIndex={-1}
          >
            {showPw ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none"
                   viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm7 0c0 5-7 9-10 9S2 17 2 12s7-9 10-9 10 4 10 9z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none"
                   viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-3 0-7-3.25-8-7.5a9.96 9.96 0 016.746-7.183M19.074 19.075A9.982 9.982 0 0022 12c-1-4.25-5-7.5-10-7.5-1.436 0-2.802.25-4.034.712M3 3l18 18" />
              </svg>
            )}
          </button>
        </div>

        <button
          onClick={login}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white p-2 rounded font-semibold"
        >
          Login
        </button>

        <p className="text-center text-sm mt-4">
          Don’t have an account?{" "}
          <span
            className="text-blue-600 font-medium cursor-pointer hover:underline"
            onClick={() => nav("/register")}
          >
            Register
          </span>
        </p>
      </div>
    </div>
  );
}
