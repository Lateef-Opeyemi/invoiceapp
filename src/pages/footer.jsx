import React from "react";
import { NavLink } from "react-router-dom";
import { FaHome, FaFileInvoiceDollar, FaClock } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 shadow-md">
      <div className="flex justify-around items-center py-3">
        
        {/* Home */}
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center text-sm ${
              isActive ? "text-[#3B82F6]" : "text-gray-400"
            }`
          }
        >
          <FaHome className="text-lg" />
          <span>Home</span>
        </NavLink>

        {/* Invoice */}
        <NavLink
          to="/invoice"
          className={({ isActive }) =>
            `flex flex-col items-center text-sm ${
              isActive ? "text-[#3B82F6]" : "text-gray-400"
            }`
          }
        >
          <FaFileInvoiceDollar className="text-lg" />
          <span>Invoice</span>
        </NavLink>

        {/* History */}
        <NavLink
          to="/history"
          className={({ isActive }) =>
            `flex flex-col items-center text-sm ${
              isActive ? "text-[#3B82F6]" : "text-gray-400"
            }`
          }
        >
          <FaClock className="text-lg" />
          <span>History</span>
        </NavLink>

      </div>
    </footer>
  );
};

export default Footer;


