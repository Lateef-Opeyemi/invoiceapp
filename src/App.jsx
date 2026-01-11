import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import {  Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./context/auth";
import Login from "./pages/login";
import Signup from "./pages/signup";
import Dashboard from "./pages/dashboard";
import InvoicePage from "./pages/invoice";
import History from "./pages/history";
const App = () => {
  const { user } = useContext(AuthContext);

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/invoice" element={<InvoicePage />} />
      <Route path="/history" element={<History />} />
      <Route
        path="/dashboard"
        element={user ? <Dashboard /> : <Navigate to="/" />}
      />
    </Routes>
  );

};

export default App;
