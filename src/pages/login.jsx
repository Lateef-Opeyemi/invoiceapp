import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { getUsers } from "../storage/storage";
import { AuthContext } from "../context/auth";

const Login = () => {
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleLogin = () => {
    const users = getUsers();
    const user = users.find((u) => u.phone === phone);

    if (!user) {
      alert("User not found. Please sign up.");
      return;
    }

    login(user);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F8FB] px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-10">
        {/* title */}
        <h1 className="text-3xl font-bold text-[#1E3A8A] mb-6 text-center">
          Welcome Back
        </h1>

        {/* form */}
        <div className="space-y-5">
          <div>
            <label className="block text-[#3BA2F6] font-medium mb-2">Phone</label>
            <input
              type="tel"
              className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7E88C3] text-[#0C0E16] placeholder:text-[#888EB0]"
              placeholder="080123456789"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <button
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-2 bg-[#3B82F6] text-white font-semibold py-3 rounded-lg hover:bg-[#2563EB] transition"
          >
            <i className="fas fa-sign-in-alt"></i> Login
          </button>

          <p className="text-center text-[#888EB0]">
            Don't have an account?{" "}
            <span
              className="text-[#3B82F6] font-semibold cursor-pointer hover:underline"
              onClick={() => navigate("/signup")}
            >
              Sign Up
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;













