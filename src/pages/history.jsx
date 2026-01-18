import React, { useEffect, useState, useContext } from "react"; 
import { FaTrashAlt, FaShareAlt } from "react-icons/fa";
import html2canvas from "html2canvas";
import { AuthContext } from "../context/auth";
import Footer from "./footer";

export default function History() {
  const { user } = useContext(AuthContext);
  const storageKey = `invoices_${user.phone}`;

  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [viewInvoiceId, setViewInvoiceId] = useState(null);
 
  // Load invoices from localStorage
  const loadInvoices = () => {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || [];
    setInvoices(saved);
  };

  useEffect(() => {
    loadInvoices();
    window.addEventListener("focus", loadInvoices);
    window.addEventListener("storage", loadInvoices);
    return () => {
      window.removeEventListener("focus", loadInvoices);
      window.removeEventListener("storage", loadInvoices);
    };
  }, [storageKey]);

  // Toggle paid/pending
  const changeStatus = (id) => {
    const updated = invoices.map((inv) =>
      inv.id === id
        ? { ...inv, status: inv.status === "paid" ? "pending" : "paid" }
        : inv
    );
    setInvoices(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  // Delete one
  const deleteOne = (id) => {
    if (!confirm("Delete this invoice?")) return;
    const updated = invoices.filter((inv) => inv.id !== id);
    setInvoices(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  // Delete all
  const deleteAll = () => {
    if (!confirm("Delete all history?")) return;
    setInvoices([]);
    localStorage.removeItem(storageKey);
  };

  // Share invoice
  const shareInvoice = (inv) => {
    const totalPaid = (inv.payments || []).reduce((s, p) => s + Number(p.amount || 0), 0);
    const balance = Number(inv.total || 0) - totalPaid;

    const paymentHistory = (inv.payments || [])
      .map(p => `₦${p.amount.toLocaleString()} – ${p.date}`)
      .join("\n");

    const text = `Invoice
Customer: ${inv.customer}
Total: ₦${inv.total.toFixed(2)}
Paid Before:
${paymentHistory || "None"}
Balance: ₦${balance.toFixed(2)}
Status: ${inv.status.toUpperCase()}
Date: ${inv.date}`;

    if (navigator.share) {
      navigator.share({ title: "Invoice", text });
    } else {
      navigator.clipboard.writeText(text);
      alert("Invoice copied");
    }
  };

  // Save invoice as image
  const saveAsImage = async (inv) => {
    try {
      const paymentHistory = (inv.payments || [])
        .map(p => `<p>₦${p.amount.toLocaleString()} – ${p.date}</p>`)
        .join("");

      const invoiceHtml = `
        <html>
          <head>
            <title>Invoice - ${inv.customer}</title>
            <style>
              body { font-family: sans-serif; padding: 20px; background: #fff; color: #000; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              th, td { border: 1px solid #000; padding: 8px; text-align: left; }
              th { background: #f0f0f0; }
              .totals { margin-top: 10px; font-weight: bold; }
            </style>
          </head>
          <body>
            <h2>Invoice</h2>
            <p><strong>Customer:</strong> ${inv.customer}</p>
            <p><strong>Date:</strong> ${inv.date}</p>
            ${inv.description ? `<p><strong>Description:</strong> ${inv.description}</p>` : ""}
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${inv.items.map(
                  (item) => `
                  <tr>
                    <td>${item.name}</td>
                    <td>${item.qty}</td>
                    <td>₦${Number(item.price || 0).toLocaleString()}</td>
                    <td>₦${(Number(item.qty || 0) * Number(item.price || 0)).toLocaleString()}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
            <div class="totals">
              <p>Subtotal: ₦${Number(inv.subtotal || 0).toLocaleString()}</p>
              <p>Tax: ₦${Number(inv.tax || 0).toLocaleString()}</p>
              <p>Total: ₦${Number(inv.total || 0).toLocaleString()}</p>
              <p>Paid Before:</p>
              ${paymentHistory || "<p>None</p>"}
              <p>Balance: ₦${(Number(inv.total || 0) - (inv.payments || []).reduce((s,p)=>s+Number(p.amount||0),0)).toLocaleString()}</p>
            </div>
          </body>
        </html>
      `;

      const newWindow = window.open();
      if (!newWindow) throw new Error("Popup blocked");
      newWindow.document.write(invoiceHtml);
      newWindow.document.close();

      const canvas = await html2canvas(newWindow.document.body, { scale: 2 });
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `invoice-${inv.customer}.png`;
      link.click();
    } catch (err) {
      console.error(err);
      alert("Failed to save invoice as image. Make sure popups are allowed.");
    }
  };

  const filtered = invoices.filter((inv) => {
    const matchName = inv.customer.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filter === "all" ? true : inv.status === filter;
    return matchName && matchStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-xl md:max-w-2xl mx-auto">
        {/* header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-4">
          <h1 className="text-2xl font-semibold text-sky-600">Invoice History</h1>
          <button onClick={deleteAll} className="text-red-500 text-sm">Delete All</button>
        </div>

        {/* search */}
        <input
          type="text"
          placeholder="Search customer..."
          className="w-full mb-4 p-2 border rounded-md"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex gap-2 mb-4 flex-wrap">
          {["all", "paid", "pending"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1 rounded-full text-sm ${filter === f ? "bg-sky-600 text-white" : "bg-white border"}`}
            >
              {f}
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-gray-400 mt-10">No invoice history</p>
        )}

        {/* list */}
        {filtered.map((inv) => {
          const totalPaid = (inv.payments || []).reduce((s, p) => s + Number(p.amount || 0), 0);
          const balance = Number(inv.total || 0) - totalPaid;

          return (
            <div key={inv.id} className="bg-white p-3 sm:p-4 mb-3 rounded-xl shadow-sm">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="font-semibold">{inv.customer}</div>
                  <div className="text-sm text-gray-500">{inv.date}</div>
                </div>

                <div className="flex flex-wrap gap-2 items-center justify-end">
                  <button
                    onClick={() => changeStatus(inv.id)}
                    className={`px-3 py-1 text-xs rounded-full ${inv.status === "paid" ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"}`}
                  >
                    {inv.status}
                  </button>

                  <button onClick={() => shareInvoice(inv)} className="text-sky-600">Share</button>

                  <button
                    onClick={() => setViewInvoiceId(viewInvoiceId === inv.id ? null : inv.id)}
                    className="text-sky-600 text-sm"
                  >
                    {viewInvoiceId === inv.id ? "Hide" : "View"}
                  </button>

                  <button onClick={() => deleteOne(inv.id)} className="text-red-500">Delete</button>
                </div>
              </div>

              {/* full invoice */}
              <div
                className={`mt-3 border-t pt-3 space-y-2 bg-white ${viewInvoiceId === inv.id ? "block" : "hidden"}`}
              >
                {inv.description && <p className="text-gray-700 font-medium">Description: {inv.description}</p>}

                <div className="overflow-x-auto">
                  <table className="w-full min-w-500px text-left border-collapse">
                    <thead>
                      <tr>
                        <th className="border-b p-2">Item</th>
                        <th className="border-b p-2">Qty</th>
                        <th className="border-b p-2">Price</th>
                        <th className="border-b p-2">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inv.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="border-b p-2">{item.name}</td>
                          <td className="border-b p-2">{item.qty}</td>
                          <td className="border-b p-2">₦{Number(item.price || 0).toLocaleString()}</td>
                          <td className="border-b p-2">₦{(Number(item.qty || 0) * Number(item.price || 0)).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Payments history */}
                {inv.payments && inv.payments.length > 0 && (
                  <div className="bg-gray-100 p-2 rounded space-y-1">
                    <div className="font-semibold text-gray-700">Payments Made:</div>
                    {inv.payments.map((p) => (
                      <div key={p.id} className="flex justify-between text-sm">
                        <span>₦{Number(p.amount || 0).toLocaleString()}</span>
                        <span className="text-gray-500">{p.date}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-gray-100 p-2 rounded space-y-1">
                  <div>Subtotal: ₦{Number(inv.subtotal || 0).toLocaleString()}</div>
                  <div>Tax: ₦{Number(inv.tax || 0).toLocaleString()}</div>
                  <div>Total: ₦{Number(inv.total || 0).toLocaleString()}</div>
                  <div className="font-bold text-red-600">Balance: ₦{balance.toLocaleString()}</div>
                </div>

                <button
                  onClick={() => saveAsImage(inv)}
                  className="w-full mt-2 bg-sky-600 text-white py-2 rounded-md"
                >
                  Save as Image
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Footer />
    </div>
  );
}







