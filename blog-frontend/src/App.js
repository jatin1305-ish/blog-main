import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import CreatePost from "./pages/Createpost";
import DashboardAdmin from "./pages/DashboardAdmin";
import DashboardUser from "./pages/DashboardUser";
import ViewPost from "./pages/ViewPost";
import UserProfile from "./pages/UserProfile";
import ProfileSettings from "./pages/ProfileSettings";

const getUser = () => JSON.parse(localStorage.getItem("user"));

export default function App() {
  const user = getUser();
  const location = useLocation();

  const hideNavbar = ["/login", "/register"].includes(location.pathname);
  const hideFooter = ["/login", "/register"].includes(location.pathname);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Show Navbar only when user is logged in and not on login/register */}
      {!hideNavbar && user && <Navbar />}

      <main className="flex-grow">
        <Routes>
          {/* Redirect to home if logged in */}
          <Route path="/" element={user ? <Navigate to="/home" /> : <Navigate to="/login" />} />
          <Route path="/login" element={user ? <Navigate to="/home" /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/home" /> : <Register />} />
          <Route path="/home" element={user ? <Home /> : <Navigate to="/login" />} />
          <Route path="/create" element={user ? <CreatePost /> : <Navigate to="/login" />} />
          <Route
            path="/dashboard"
            element={
              user
                ? user.role === "admin"
                  ? <DashboardAdmin />
                  : <DashboardUser />
                : <Navigate to="/login" />
            }
          />
          <Route path="/post/:id" element={user ? <ViewPost /> : <Navigate to="/login" />} />
          <Route path="/profile" element={user ? <ProfileSettings /> : <Navigate to="/login" />} />
          <Route path="/profile/:userId" element={user ? <UserProfile /> : <Navigate to="/login" />} />
          {/* Fallback catch-all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      {/* Show Footer only when user is logged in and not on login/register pages */}
      {!hideFooter && user && <Footer />}
    </div>
  );
}
