import React from "react";
import "./assets/css/main.css";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./components/dashboard/Dashboard";
import { ProtectedRoute, RedirectRoute } from "./routes/manageRoutes";
import Cookies from "js-cookie";
import Layout from "./components/dashboard/Layout";
import Plans from "./components/auth/Plans";
import Profile from "./components/dashboard/components/profile/Profile";
import "animate.css";
import { organizationRoute } from "./routes/organization-route";
import { authRoute } from "./routes/auth-route";
import { groupRoute } from "./routes/group-route";
import { memberRoutes } from "./routes/member-routes";
import AddFirstGroup from "./components/dashboard/components/group/AddFirstGroup";

const App = () => {
  const user = Cookies.get("user") ? JSON.parse(Cookies.get("user")) : "";
  const organization = Cookies.get("organization") ? JSON.parse(Cookies.get("organization")) : "";
  const token = Cookies.get("token") ? Cookies.get("token") : "";
  const auth = {
    user,
    organization,
    token,
  };
  return (
    <div>
      <Router basename="/">
        <Routes>
          {authRoute(Route)}
          <Route
            path="/add-group"
            element={
              // <ProtectedRoute>
              <AddFirstGroup />
              // </ProtectedRoute>
            }
          />

          <Route path="/" element={<Layout auth={auth} token={token} />}>
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard title="Dashboard" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard title="Dashboard" />
                </ProtectedRoute>
              }
            />

            {organizationRoute(Route)}
            {groupRoute(Route)}
            {memberRoutes(Route)}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile title="Profile" />
                </ProtectedRoute>
              }
            />
          </Route>
          <Route
            path="/plans"
            element={
              <ProtectedRoute>
                <Plans auth={auth} token={token} title="Plans" />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </div>
  );
};

export default App;
