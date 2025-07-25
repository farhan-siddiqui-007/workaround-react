import React from "react";
import { ProtectedRoute } from "./manageRoutes";
import Roles from "../components/dashboard/components/roles_permissions/Roles";
import Permissions from "../components/dashboard/components/roles_permissions/Permissions";
import AssignPermissionsToRole from "../components/dashboard/components/roles_permissions/AssignPermissionsToRole";

export const roles_PermissionsRoutes = (Route, permissions) => {
  return (
    <>
      {permissions?.manage_roles && (
        <Route
          path="/roles"
          element={
            <ProtectedRoute>
              <Roles title="Roles" />
            </ProtectedRoute>
          }
        />
      )}
      {/* {permissions?.manage_permissions && <Route
        path="/permissions"
        element={
          <ProtectedRoute>
            <Permissions title="Permissions" />
          </ProtectedRoute>
        }
      />} */}
      {permissions?.manage_permissions && (
        <Route
          path="/assign-permission"
          element={
            <ProtectedRoute>
              <AssignPermissionsToRole title="Assign Permissions" />
            </ProtectedRoute>
          }
        />
      )}
    </>
  );
};
