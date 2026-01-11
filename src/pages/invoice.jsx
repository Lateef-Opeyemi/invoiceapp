import React, { useState, useEffect, useContext } from "react";
import { FaTrashAlt, FaShareAlt } from "react-icons/fa";
import Footer from "./footer";
import { AuthContext } from "../context/auth";

export default function InvoiceApp() {
  const { user } = useContext(AuthContext);
  const storageKey = `invoices_${user.phone}`;

  const [customer, setCustomer] = useState("");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState([{ name: "", qty: 1, price: 0 }]);
  const [tax, setTax] = useState(0);
  const [invoices, setInvoices] = useState([]);
  const [viewInvoiceId, setViewInvoiceId] = useState(null);

  /* load permanent invoices */
  useEffect(() => {
    const savedInvoices = JSON.parse(localStorage.getItem(storageKey)) || [];
    setInvoices(savedInvoices);
  }, [storageKey]);

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = field === "name" ? value : Number(value);
    setItems(newItems);
  };

  const addItem = () =>
    setItems([...items, { name: "", qty: 1, price: 0 }]);

  const removeItem = (index) =>
    setItems(items.filter((_, i) => i !== index));

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.qty) * Number(item.price),
    0
  );

  const total = subtotal + Number(tax);

  /* save as image */
  const handleSaveInvoice = () => {
    if (!customer.trim()) {
      alert("Please enter customer name");
      return;
    }

    const cleanItems = items.map((item) => ({
      name: item.name,
      qty: Number(item.qty),
      price: Number(item.price),
    }));

    const newInvoice = {
      id: Date.now(),
      customer,
      description,
      items: cleanItems,
      subtotal: Number(subtotal),
      tax: Number(tax),
      total: Number(total),
      date: new Date().toLocaleDateString(),
      status: "pending",
    };

    const updated = [newInvoice, ...invoices];
    setInvoices(updated);

    localStorage.setItem(storageKey, JSON.stringify(updated));

    // notify history page
    window.dispatchEvent(new Event("storage"));

    
    setCustomer("");
    setDescription("");
    setItems([{ name: "", qty: 1, price: 0 }]);
    setTax(0);
  };

  const handleViewInvoice = (id) => {
    setViewInvoiceId(viewInvoiceId === id ? null : id);
  };

  const handleShareInvoice = (inv) => {
    const text = `Invoice
Customer: ${inv.customer}
Total: ₦${inv.total.toFixed(2)}
Status: ${inv.status.toUpperCase()}
Date: ${inv.date}`;

    if (navigator.share) {
      navigator.share({ title: "Invoice", text });
    } else {
      navigator.clipboard.writeText(text);
      alert("Invoice copied to clipboard");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* create invoice */}
      <div className="max-w-xl mx-auto bg-white p-4 md:p-6 rounded-lg shadow-md mb-6">
        <h1 className="text-2xl font-semibold mb-4 text-sky-600">
          New Invoice
        </h1>

        <input
          type="text"
          placeholder="Customer Name"
          className="w-full mb-3 p-2 border rounded-md"
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
        />

        <input
          type="text"
          placeholder="Description"
          className="w-full mb-3 p-2 border rounded-md"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* item */}
        <div className="mb-4">
          {items.map((item, index) => (
            <div
              key={index}
              className="flex flex-col sm:flex-row gap-2 items-center mb-2"
            >
              <input
                type="text"
                placeholder="Item name"
                className="flex-1 p-2 border rounded-md"
                value={item.name}
                onChange={(e) =>
                  handleItemChange(index, "name", e.target.value)
                }
              />
              <input
                type="number"
                placeholder="Qty"
                className="w-full sm:w-20 p-2 border rounded-md"
                value={item.qty}
                min={1}
                onChange={(e) =>
                  handleItemChange(index, "qty", e.target.value)
                }
              />
              <input
                type="number"
                placeholder="Price"
                className="w-full sm:w-24 p-2 border rounded-md"
                value={item.price}
                min={0}
                onChange={(e) =>
                  handleItemChange(index, "price", e.target.value)
                }
              />
              <button
                onClick={() => removeItem(index)}
                className="text-red-500"
              >
                <FaTrashAlt />
              </button>
            </div>
          ))}

          <button
            onClick={addItem}
            className="w-full p-2 border-2 border-dashed border-sky-400 rounded-md text-sky-600"
          >
            + Add Another Item
          </button>
        </div>

        {/* total */}
        <div className="mb-4 p-4 border rounded-md bg-gray-50">
          <div className="flex justify-between mb-1">
            <span>Subtotal</span>
            <span>₦{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span>Tax</span>
            <input
              type="number"
              className="w-20 p-1 border rounded-md"
              value={tax}
              min={0}
              onChange={(e) => setTax(Number(e.target.value))}
            />
          </div>
          <div className="flex justify-between font-bold text-sky-600">
            <span>Total</span>
            <span>₦{total.toFixed(2)}</span>
          </div>
        </div>

        <button
          onClick={handleSaveInvoice}
          className="w-full bg-sky-600 text-white p-3 rounded-md"
        >
          Save Invoice
        </button>
      </div>

      {/*recent invoice */}
      <div className="max-w-xl mx-auto">
        <h2 className="text-xl font-semibold mb-3 text-sky-600">
          Recent Invoices
        </h2>

        {invoices.length === 0 && (
          <p className="text-gray-500">No invoices yet.</p>
        )}

        {invoices.map((inv) => (
          <div key={inv.id} className="bg-white p-4 mb-3 rounded-md shadow-md">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold">{inv.customer}</div>
                <div className="text-gray-500 text-sm">{inv.date}</div>
              </div>

              <div className="flex gap-2 items-center">
                <button
                  onClick={() => handleShareInvoice(inv)}
                  className="text-sky-600"
                >
                  <FaShareAlt />
                </button>

                <button
                  onClick={() => handleViewInvoice(inv.id)}
                  className="text-sky-600"
                >
                  {viewInvoiceId === inv.id ? "Hide" : "View"}
                </button>
              </div>
            </div>

            {viewInvoiceId === inv.id && (
              <div className="mt-3 border-t pt-3 space-y-2">
                <table className="w-full text-left">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inv.items.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.name}</td>
                        <td>{item.qty}</td>
                        <td>₦{item.price.toFixed(2)}</td>
                        <td>
                          ₦{(item.qty * item.price).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex justify-between font-bold text-sky-600">
                  <span>Total:</span>
                  <span>₦{inv.total.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <Footer />
    </div>
  );
}

