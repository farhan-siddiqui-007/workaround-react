import React from "react";
import { ProtectedRoute } from "./manageRoutes";
import Members from "../components/dashboard/components/members/Members";
import AddMember from "../components/dashboard/components/members/AddMember";
import EditMember from "../components/dashboard/components/members/EditMember";
import MembersApproval from "../components/dashboard/components/members/MembersApproval";

export const memberRoutes = (Route, permissions) => {
  return (
    <>
      {permissions?.member_management && permissions?.view_member && (
        <Route
          path="/members"
          element={
            <ProtectedRoute>
              <Members title="Members" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions?.member_management && permissions?.create_member && (
        <Route
          path="/member/add"
          element={
            <ProtectedRoute>
              <AddMember title="Add Member" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions?.member_management && permissions?.edit_member && (
        <Route
          path="/member/edit"
          element={
            <ProtectedRoute>
              <EditMember title="Edit Member" />
            </ProtectedRoute>
          }
        />
      )}
      {permissions?.member_management && (
        <Route
          path="/members/approval"
          element={
            <ProtectedRoute>
              <MembersApproval title="Members Approval" />
            </ProtectedRoute>
          }
        />
      )}
      {/* ^member_approval */}
    </>
  );
};
