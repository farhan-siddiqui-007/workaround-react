import React from "react";
import OrganizationProfile from "../components/dashboard/components/organization/OrganizationProfile";
import Subscription from "../components/dashboard/components/organization/Subscription";
import PaymentHistory from "../components/dashboard/components/organization/PaymentHistory";
import { ProtectedRoute } from "./manageRoutes";

export const organizationRoute = (Route, permissions) => {

  return (
    <>
      {permissions?.organization_profile_view && (
        <Route
          path="/organization/profile"
          element={
            <ProtectedRoute>
              <OrganizationProfile title="Organization Profile" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions?.upgrade_plan && (
        <Route
          path="/organization/upgrade-plan"
          element={
            <ProtectedRoute>
              <Subscription title="Subscription" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions?.view_transaction && (
        <Route
          path="/organization/payment-history"
          element={
            <ProtectedRoute>
              <PaymentHistory title="Payment History" />
            </ProtectedRoute>
          }
        />
      )}
    </>
  );
};
