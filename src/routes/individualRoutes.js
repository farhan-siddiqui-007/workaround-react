import React from "react";
import { ProtectedRoute } from "./manageRoutes";
import Members from "../components/dashboard/components/members/Members";
import AddMember from "../components/dashboard/components/members/AddMember";
import EditMember from "../components/dashboard/components/members/EditMember";
import MembersApproval from "../components/dashboard/components/members/MembersApproval";
import PaymentHistory from "../components/dashboard/components/organization/PaymentHistory";
import AddMemberIndividual from "../components/dashboard/components/members/AddMemberIndividual";
import MembersIndividual from "../components/dashboard/components/members/MembersIndividual";
import PaymentHistoryIndividual from "../components/dashboard/components/organization/PaymentHistoryIndividual";
import EditMemberIndividual from "../components/dashboard/components/members/EditMemberIndividual";
import MemberDetailIndividual from "../components/dashboard/components/members/MemberDetailIndividual";
export const individualRoutes = (Route, permissions) => {
  return (
    <>
        <Route
          path="/members"
          element={
            <ProtectedRoute>
              <MembersIndividual title="Members" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/member/add"
          element={
            <ProtectedRoute>
              <AddMemberIndividual title="Add Member" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/member/edit"
          element={
            <ProtectedRoute>
              <EditMemberIndividual title="Edit Member" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/member/detail"
          element={
            <ProtectedRoute>
              <MemberDetailIndividual title="Member Detail" />
            </ProtectedRoute>
          }
        />
          {true && (
        <Route
          path="/payment-history"
          element={
            <ProtectedRoute>
              <PaymentHistoryIndividual  title="Payment History" />
            </ProtectedRoute>
          }
        />
      )}
        {/* <Route
          path="/members/approval"
          element={
            <ProtectedRoute>
              <MembersApproval title="Members Approval" />
            </ProtectedRoute>
          }
        /> */}
      {/* ^member_approval */}
    </>
  );
};
