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
        <button onClick={logout} className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition">
          <i className="fas fa-sign-out-alt"></i> Logout
        </button>
      </div>

      {/* Add Invoice */}
      <div className="mb-8 text-center">
        <button onClick={() => navigate("/invoice")} className="flex items-center justify-center gap-2 bg-sky-600 text-white px-6 py-3 rounded-lg hover:bg-sky-700 transition mx-auto">
          <i className="fas fa-plus"></i> Add Invoice
        </button>
      </div>

      {/* Recent Invoices */}
      <div className="bg-white shadow rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Invoices</h2>

        {recentInvoices.length === 0 ? (
          <p className="text-gray-500 text-center py-6">No recent invoices</p>
        ) : (
          <div className="space-y-6">
            {recentInvoices.map(inv => (
              <div key={inv.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between flex-col sm:flex-row gap-2 mb-3">
                  <div>
                    <p className="font-medium text-gray-900">{inv.customer}</p>
                    <p className="text-sm text-gray-500">₦{inv.total?.toLocaleString()}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-white text-xs ${inv.status==="paid"?"bg-green-500":inv.status==="pending"?"bg-yellow-500":"bg-gray-400"}`}>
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
                      {inv.items.map((i, idx)=>(
                        <tr key={idx}>
                          <td className="border-b p-2">{i.name}</td>
                          <td className="border-b p-2">{i.qty}</td>
                          <td className="border-b p-2">₦{i.price.toLocaleString()}</td>
                          <td className="border-b p-2">₦{(i.qty*i.price).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-between font-bold text-sky-600 mt-3">
                  <span>Total:</span>
                  <span>₦{inv.total?.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;
