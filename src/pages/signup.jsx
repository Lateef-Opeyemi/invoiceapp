import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { getUsers, saveUsers } from "../storage/storage";
import { AuthContext } from "../context/auth";

const Signup = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleSignup = () => {
    if (!name || !phone) return alert("Fill all fields");

    const users = getUsers();
    const exists = users.find(u => u.phone === phone);

    if (exists) {
      alert("User exists. Please login.");
      return;
    }

    const newUser = { name, phone };
    saveUsers([...users, newUser]);
    login(newUser);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F8FB] px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-10">
        {/* Title */}
        <h1 className="text-3xl font-bold text-[#1E3A8A] mb-6 text-center">
          Create Account
        </h1>

        {/* Form */}
        <div className="space-y-5">
          <div>
            <label className="block text-[#3BA2F6] font-medium mb-2">Name</label>
            <input
              type="text"
              className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7E88C3] text-[#0C0E16] placeholder:text-[#888EB0]"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[#3BA2F6] font-medium mb-2">Phone</label>
            <input
              type="tel"
              className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7E88C3] text-[#0C0E16] placeholder:text-[#888EB0]"
              placeholder="08012345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <button
            onClick={handleSignup}
            className="w-full flex items-center justify-center gap-2 bg-[#3B82F6] text-white font-semibold py-3 rounded-lg hover:bg-[#2563EB] transition"
          >
            <i className="fas fa-user-plus"></i> Sign Up
          </button>

          <p className="text-center text-[#888EB0]">
            Already have an account?{" "}
            <span
              className="text-[#3B82F6] font-semibold cursor-pointer hover:underline"
              onClick={() => navigate("/")}
            >
              Login
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;

