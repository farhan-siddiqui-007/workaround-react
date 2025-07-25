import React from "react";
import { ProtectedRoute, RedirectRoute } from "./manageRoutes";
import Login from "../components/auth/Login";
import ForgotPassword from "../components/auth/ForgotPassword";
import RegisterIndividual from "../components/auth/RegisterIndividual";
import RegisterOrganization from "../components/auth/RegisterOrganization";

export const authRoute = (Route,setPermissions) => {
  return (
    <>
      <Route
        path="/login"
        element={
          <RedirectRoute>
            <Login setPermissions={setPermissions} />
          </RedirectRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <RedirectRoute>
            <ForgotPassword />
          </RedirectRoute>
        }
      />
      <Route
        path="/register/individual"
        element={
          <RedirectRoute>
            <RegisterIndividual />
          </RedirectRoute>
        }
      />
      <Route
        path="/register/organization"
        element={
          <RedirectRoute>
            <RegisterOrganization setPermissions={setPermissions}  />
          </RedirectRoute>
        }
      />
    </>
  );
};
