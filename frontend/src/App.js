import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

// Components
import LandingPage from "./components/LandingPage";
import CitizenPortal from "./components/CitizenPortal";
import AdminDashboard from "./components/AdminDashboard";
import LoginForm from "./components/LoginForm";
import SubmitComplaint from "./components/SubmitComplaint";
import TrackComplaint from "./components/TrackComplaint";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize system on first load
  useEffect(() => {
    const initializeSystem = async () => {
      try {
        await axios.post(`${API}/init`);
      } catch (error) {
        console.log("System already initialized or error:", error);
      }
      setLoading(false);
    };

    initializeSystem();

    // Check for stored user
    const storedUser = localStorage.getItem('urbanwatch_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('urbanwatch_user', JSON.stringify(userData));
    toast.success('Login successful!');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('urbanwatch_user');
    toast.success('Logged out successfully!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing UrbanWatch...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={
            user ? <Navigate to={user.role === 'admin' ? '/admin' : '/citizen'} /> : 
            <LoginForm onLogin={login} />
          } />
          <Route path="/citizen" element={
            user && user.role === 'citizen' ? 
            <CitizenPortal user={user} onLogout={logout} /> : 
            <Navigate to="/login" />
          } />
          <Route path="/admin" element={
            user && user.role === 'admin' ? 
            <AdminDashboard user={user} onLogout={logout} /> : 
            <Navigate to="/login" />
          } />
          <Route path="/submit" element={
            user ? <SubmitComplaint user={user} /> : <Navigate to="/login" />
          } />
          <Route path="/track" element={<TrackComplaint />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
