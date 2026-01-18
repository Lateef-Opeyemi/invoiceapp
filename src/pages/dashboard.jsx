import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/auth";
import { useNavigate } from "react-router-dom";
import Footer from "./footer";

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  if (!user) return <p>Loading user...</p>;

  const navigate = useNavigate();
  const storageKey = `invoices_${user.phone}`;
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || [];
    setInvoices(saved);
  }, [storageKey]);

  const recentInvoices = invoices.slice(-3).reverse();

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
        <h1 className="text-3xl font-bold text-gray-900">Hello, {user.name}</h1>
        <button
          onClick={logout}
          className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
        >
          <i className="fas fa-sign-out-alt"></i> Logout
        </button>
      </div>

      {/* add invoice */}
      <div className="mb-8 text-center">
        <button
          onClick={() => navigate("/invoice")}
          className="flex items-center justify-center gap-2 bg-sky-600 text-white px-6 py-3 rounded-lg hover:bg-sky-700 transition mx-auto"
        >
          <i className="fas fa-plus"></i> Add Invoice
        </button>
      </div>

      {/* recent invoices */}
      <div className="bg-white shadow rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Invoices</h2>

        {recentInvoices.length === 0 ? (
          <p className="text-gray-500 text-center py-6">No recent invoices</p>
        ) : (
          <div className="space-y-6">
            {recentInvoices.map((inv) => {
              const totalPaid = (inv.payments || []).reduce((s, p) => s + Number(p.amount || 0), 0);
              const balance = Number(inv.total || 0) - totalPaid;

              return (
                <div key={inv.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between flex-col sm:flex-row gap-2 mb-3">
                    <div>
                      <p className="font-medium text-gray-900">{inv.customer}</p>
                      <p className="text-sm text-gray-500">{inv.date}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-white text-xs ${
                        inv.status === "paid"
                          ? "bg-green-500"
                          : inv.status === "pending"
                          ? "bg-yellow-500"
                          : "bg-gray-400"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr>
                          <th className="border-b p-2">Item</th>
                          <th className="border-b p-2">Qty</th>
                          <th className="border-b p-2">Price</th>
                          <th className="border-b p-2">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inv.items.map((i, idx) => (
                          <tr key={idx}>
                            <td className="border-b p-2">{i.name}</td>
                            <td className="border-b p-2">{i.qty}</td>
                            <td className="border-b p-2">₦{Number(i.price || 0).toLocaleString()}</td>
                            <td className="border-b p-2">₦{(Number(i.qty || 0) * Number(i.price || 0)).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Payments & Balance */}
                  {inv.payments && inv.payments.length > 0 && (
                    <div className="bg-gray-100 p-2 rounded mt-2 space-y-1">
                      <div className="font-semibold text-gray-700">Payments Made:</div>
                      {inv.payments.map((p) => (
                        <div key={p.id} className="flex justify-between text-sm">
                          <span>₦{Number(p.amount || 0).toLocaleString()}</span>
                          <span className="text-gray-500">{p.date}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-between font-bold text-sky-600 mt-3">
                    <span>Total:</span>
                    <span>₦{inv.total?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-red-600">
                    <span>Balance:</span>
                    <span>₦{balance.toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;

