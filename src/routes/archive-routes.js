import React from "react";
import { ProtectedRoute } from "./manageRoutes";
import Members from "../components/dashboard/components/members/Members";
import AddMember from "../components/dashboard/components/members/AddMember";
import EditMember from "../components/dashboard/components/members/EditMember";
import MembersApproval from "../components/dashboard/components/members/MembersApproval";
import Arc_Members from "../components/dashboard/components/archive/Arc_Members";
import Arc_Markers from "../components/dashboard/components/archive/Arc_Markers";

export const archiveRoutes = (Route, permissions) => {
  return (
    <>
      {permissions?.archive && (
        <Route
          path="/archive/members"
          element={
            <ProtectedRoute>
              <Arc_Members title="Members" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions?.archive && (
        <Route
          path="/archive/markers"
          element={
            <ProtectedRoute>
              <Arc_Markers title="Members" />
            </ProtectedRoute>
          }
        />
      )}
    </>
  );
};
