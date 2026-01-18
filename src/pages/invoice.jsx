import React, { useState, useEffect, useContext } from "react";
import { FaTrashAlt } from "react-icons/fa";
import { AuthContext } from "../context/auth";
import Footer from "./footer";

export default function Invoice() {
  const { user } = useContext(AuthContext);
  const storageKey = `invoices_${user.phone}`;

  const [customer, setCustomer] = useState("");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState([{ name: "", qty: "", price: "" }]);
  const [tax, setTax] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [payments, setPayments] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [viewId, setViewId] = useState(null);

 
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || [];
    setInvoices(saved);
  }, [storageKey]);

  /* calculation */
  const subtotal = items.reduce(
    (s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0),
    0
  );
  const total = subtotal + (Number(tax) || 0);
  const totalPaid = payments.reduce(
    (s, p) => s + Number(p.amount || 0),
    0
  );
  const balance = total - totalPaid - (Number(amountPaid) || 0);

  /*item */
  const handleItemChange = (i, field, value) => {
    const updated = [...items];
    updated[i][field] = value;
    setItems(updated);
  };

  const addItem = () =>
    setItems([...items, { name: "", qty: "", price: "" }]);

  const removeItem = (i) =>
    setItems(items.filter((_, idx) => idx !== i));

  /* payment */
  const removePayment = (id) =>
    setPayments(payments.filter((p) => p.id !== id));

  /* save*/
  const saveInvoice = () => {
    if (!customer) return alert("Customer name required");

    const newPayments =
      amountPaid && Number(amountPaid) > 0
        ? [
            ...payments,
            {
              id: Date.now(),
              amount: Number(amountPaid),
              date: new Date().toLocaleString(),
            },
          ]
        : payments;

    const invoiceData = {
      id: editingId || Date.now(),
      customer,
      description,
      items,
      subtotal,
      tax: Number(tax || 0),
      total,
      payments: newPayments,
      status:
        total -
          newPayments.reduce(
            (s, p) => s + Number(p.amount || 0),
            0
          ) <=
        0
          ? "paid"
          : "pending",
      date: editingId
        ? invoices.find((i) => i.id === editingId)?.date
        : new Date().toLocaleString(),
    };

    const updated = editingId
      ? invoices.map((inv) =>
          inv.id === editingId ? invoiceData : inv
        )
      : [invoiceData, ...invoices];

    localStorage.setItem(storageKey, JSON.stringify(updated));
    setInvoices(updated);
    resetForm();
  };

  const resetForm = () => {
    setCustomer("");
    setDescription("");
    setItems([{ name: "", qty: "", price: "" }]);
    setTax("");
    setAmountPaid("");
    setPayments([]);
    setEditingId(null);
  };

  const editInvoice = (inv) => {
    setEditingId(inv.id);
    setCustomer(inv.customer);
    setDescription(inv.description || "");
    setItems(inv.items || []);
    setTax(inv.tax || "");
    setPayments(inv.payments || []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteInvoice = (id) => {
    if (!confirm("Delete this invoice?")) return;
    const updated = invoices.filter((i) => i.id !== id);
    setInvoices(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      {/* create/update */}
      <div className="max-w-xl mx-auto bg-white p-4 rounded shadow">
        <h1 className="text-xl font-semibold text-sky-600 mb-4">
          {editingId ? "Update Invoice" : "New Invoice"}
        </h1>

        <input
          placeholder="Customer name"
          className="w-full p-2 border rounded mb-2"
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
        />

        <input
          placeholder="Description"
          className="w-full p-2 border rounded mb-4"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {items.map((item, i) => (
          <div
            key={i}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-2"
          >
            <input
              placeholder="Item"
              className="p-2 border rounded"
              value={item.name}
              onChange={(e) =>
                handleItemChange(i, "name", e.target.value)
              }
            />
            <input
              placeholder="Quantity"
              className="p-2 border rounded"
              value={item.qty}
              onChange={(e) =>
                handleItemChange(i, "qty", e.target.value)
              }
            />
            <input
              placeholder="Amount"
              className="p-2 border rounded"
              value={item.price}
              onChange={(e) =>
                handleItemChange(i, "price", e.target.value)
              }
            />
            <button
              onClick={() => removeItem(i)}
              className="text-red-500 flex justify-center items-center"
            >
              <FaTrashAlt />
            </button>
          </div>
        ))}

        <button
          onClick={addItem}
          className="w-full border-dashed border p-2 text-sky-600 mb-4"
        >
          + Add Item
        </button>

        <input
          placeholder="Tax"
          className="w-full p-2 border rounded mb-2"
          value={tax}
          onChange={(e) => setTax(e.target.value)}
        />

        {payments.length > 0 && (
          <div className="bg-gray-100 p-3 rounded mb-3">
            <div className="font-semibold mb-2">Paid Before</div>
            {payments.map((p) => (
              <div
                key={p.id}
                className="flex justify-between text-sm mb-1"
              >
                <span>
                  ₦{Number(p.amount).toLocaleString()} – {p.date}
                </span>
                <button
                  onClick={() => removePayment(p.id)}
                  className="text-red-500"
                >
                  <FaTrashAlt />
                </button>
              </div>
            ))}
          </div>
        )}

        <input
          placeholder="Add new payment"
          className="w-full p-2 border rounded mb-3"
          value={amountPaid}
          onChange={(e) => setAmountPaid(e.target.value)}
        />

        <div className="bg-gray-100 p-3 rounded text-sm space-y-1">
          <div>Subtotal: ₦{subtotal.toLocaleString()}</div>
          <div>Total: ₦{total.toLocaleString()}</div>
          <div>Paid Before: ₦{totalPaid.toLocaleString()}</div>
          <div className="font-bold">
            Balance: ₦{balance.toLocaleString()}
          </div>
        </div>

        <button
          onClick={saveInvoice}
          className="w-full mt-4 bg-sky-600 text-white py-2 rounded"
        >
          {editingId ? "Update Invoice" : "Save Invoice"}
        </button>
      </div>

      {/* recent invoices */}
      <div className="max-w-xl mx-auto mt-6">
        <h2 className="font-semibold mb-3">Recent Invoices</h2>

        {invoices.slice(0, 5).map((inv) => {
          const paidBefore = (inv.payments || []).reduce(
            (s, p) => s + Number(p.amount || 0),
            0
          );
          const balanceLeft =
            Number(inv.total || 0) - paidBefore;

          return (
            <div
              key={inv.id}
              className="bg-white p-3 mb-2 rounded shadow"
            >
              <div className="flex justify-between">
                <div>
                  <div className="font-semibold">{inv.customer}</div>
                  <div className="text-sm text-gray-500">
                    {inv.date}
                  </div>
                </div>

                <div className="flex gap-3 text-sm">
                  <button
                    onClick={() =>
                      setViewId(viewId === inv.id ? null : inv.id)
                    }
                    className="text-sky-600"
                  >
                    {viewId === inv.id ? "Hide" : "View"}
                  </button>
                  <button
                    onClick={() => editInvoice(inv)}
                    className="text-green-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteInvoice(inv.id)}
                    className="text-red-500"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {viewId === inv.id && (
                <div className="mt-3 border-t pt-3 text-sm space-y-2">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inv.items.map((it, i) => (
                        <tr key={i}>
                          <td>{it.name}</td>
                          <td>{it.qty}</td>
                          <td>
                            ₦{Number(it.price).toLocaleString()}
                          </td>
                          <td>
                            ₦
                            {(
                              Number(it.qty) *
                              Number(it.price)
                            ).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="bg-gray-100 p-2 rounded">
                    <div>Total: ₦{inv.total.toLocaleString()}</div>
                    <div>
                      Paid: ₦{paidBefore.toLocaleString()}
                    </div>
                    <div className="font-bold text-red-600">
                      Balance: ₦{balanceLeft.toLocaleString()}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Footer />
    </div>
  );
}


