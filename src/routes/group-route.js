import React from "react";
import { ProtectedRoute } from "./manageRoutes";
import AddGroup from "../components/dashboard/components/group/AddGroup";
import Groups from "../components/dashboard/components/group/Groups";
import GroupDetail from "../components/dashboard/components/group/GroupDetail";
import EditGroup from "../components/dashboard/components/group/EditGroup";
import GroupDashboard from "../components/dashboard/components/group/GroupDashboard";
import MemberRequests from "../components/dashboard/components/group/MemberRequests";
import UploadCsv from "../components/dashboard/components/group/UploadCsv";

export const groupRoute = (Route, permissions) => {
  return (
    <>
      {permissions?.create_group && (
        <Route
          path="/group/create"
          element={
            <ProtectedRoute>
              <AddGroup title="Create Group" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions?.edit_group && (
        <Route
          path="/group/edit"
          element={
            <ProtectedRoute>
              <EditGroup title="Manage Group" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions?.view_group && (
        <Route
          path="/groups"
          element={
            <ProtectedRoute>
              <Groups title="Groups" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions?.view_group && (
        <Route
          path="/group/detail"
          element={
            <ProtectedRoute>
              <GroupDetail title="Group Detail" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions?.group_management && (
        <Route
          path="/group/dashboard"
          element={
            <ProtectedRoute>
              <GroupDashboard title="Dashboard" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions && (
        <Route
          path="/upload-csv"
          element={
            <ProtectedRoute>
              <UploadCsv title="Upload Csv" />
            </ProtectedRoute>
          }
        />
      )}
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
