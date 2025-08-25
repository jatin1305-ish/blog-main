import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API } from "../api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const nav = useNavigate();

  const register = async () => {
    try {
      await axios.post(`${API}/api/auth/register`, form);
      alert("Registered! You may now login.");
      nav("/login");
    } catch {
      alert("Failed to register.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-400 to-green-500 flex justify-center items-center flex-col p-4">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 drop-shadow">
        Blog Platform
      </h1>

      <div className="bg-white p-8 rounded-lg shadow-xl w-[350px]">
        <h2 className="text-2xl text-center font-bold text-teal-700 mb-6">Register</h2>

        <input
          type="text"
          placeholder="Full Name"
          className="w-full border p-2 mb-3 rounded"
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 mb-3 rounded"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full border p-2 mb-4 rounded"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <button
          onClick={register}
          className="w-full bg-teal-600 hover:bg-teal-700 text-white p-2 rounded font-semibold"
        >
          Register
        </button>

        <p className="text-center text-sm mt-4">
          Already have an account?{" "}
          <span
            className="text-blue-600 cursor-pointer hover:underline"
            onClick={() => nav("/login")}
          >
            Login here
          </span>
        </p>
      </div>
    </div>
  );
}
