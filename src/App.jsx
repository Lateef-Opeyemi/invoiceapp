import React, { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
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
      <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/" />} />
      <Route path="/invoice" element={user ? <InvoicePage /> : <Navigate to="/" />} />
      <Route path="/history" element={user ? <History /> : <Navigate to="/" />} />
      <Route path="*" element={<Navigate to="/" />} /> 
    </Routes>
  );
};

export default App;

