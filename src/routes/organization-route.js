import React from "react";
import OrganizationProfile from "../components/dashboard/components/organization/OrganizationProfile";
import Subscription from "../components/dashboard/components/organization/Subscription";
import PaymentHistory from "../components/dashboard/components/organization/PaymentHistory"; 
import { ProtectedRoute } from "./manageRoutes";

export const organizationRoute = (Route) => {
  return (
    <>
      <Route
        path="/organization/profile"
        element={
          <ProtectedRoute>
            <OrganizationProfile title="Organization Profile" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/organization/subscription"
        element={
          <ProtectedRoute>
            <Subscription title="Subscription" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/organization/payment-history"
        element={
          <ProtectedRoute>
            <PaymentHistory title="Payment History" />
          </ProtectedRoute>
        }
      />
    </>
  );
};
