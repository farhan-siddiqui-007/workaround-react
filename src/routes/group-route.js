import React from "react";
import { ProtectedRoute } from "./manageRoutes";
import AddGroup from "../components/dashboard/components/group/AddGroup";
import Groups from "../components/dashboard/components/group/Groups";
import GroupDetail from "../components/dashboard/components/group/GroupDetail";
import EditGroup from "../components/dashboard/components/group/EditGroup";
import GroupDashboard from "../components/dashboard/components/group/GroupDashboard";
import MemberRequests from "../components/dashboard/components/group/MemberRequests";

export const groupRoute = (Route) => {
  return (
    <>
      <Route
        path="/group/create"
        element={
          <ProtectedRoute>
            <AddGroup title="Create Group" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/group/edit"
        element={
          <ProtectedRoute>
            <EditGroup title="Manage Group" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups"
        element={
          <ProtectedRoute>
            <Groups title="Groups" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/group/detail"
        element={
          <ProtectedRoute>
            <GroupDetail title="Group Detail" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/group/dashboard"
        element={
          <ProtectedRoute>
            <GroupDashboard title="Dashboard" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/group/requests"
        element={
          <ProtectedRoute>
            <MemberRequests title="Member Requests" />
          </ProtectedRoute>
        }
      />
      
    </>
  );
};
