import React, { useEffect, useState } from "react";
import "./assets/css/main.css";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./components/dashboard/Dashboard";
import { ProtectedRoute, RedirectRoute } from "./routes/manageRoutes";
import Cookies from "js-cookie";
import Layout from "./components/dashboard/Layout";
import Plans from "./components/auth/Plans";
import IndivisualPlans from "./components/auth/PlansInvdivisual";
import Profile from "./components/dashboard/components/profile/Profile";
import "animate.css";
import { organizationRoute } from "./routes/organization-route";
import { authRoute } from "./routes/auth-route";
import { groupRoute } from "./routes/group-route";
import { memberRoutes } from "./routes/member-routes";
import AddFirstGroup from "./components/dashboard/components/group/AddFirstGroup";
import { roles_PermissionsRoutes } from "./routes/roles_permissions";
import Unauthorized from "./components/dashboard/Unauthorized";
import { archiveRoutes } from "./routes/archive-routes";
import IndividualLayout from "./components/dashboard/IndividualLayout";
import IndividualDashboard from "./components/dashboard/IndividualDashboard";
import { individualRoutes } from "./routes/individualRoutes";
import MemberDetailIndividual from "./components/dashboard/components/members/MemberDetailIndividual";

const App = () => {
  const user = Cookies.get("user") ? JSON.parse(Cookies.get("user")) : "";
  const organization = Cookies.get("organization") ? JSON.parse(Cookies.get("organization")) : "";
  const token = Cookies.get("token") ? Cookies.get("token") : "";
  // const permissions = Cookies.get("permissions") ? JSON.parse(Cookies.get("permissions")) : "";

  const auth = {
    user,
    organization,
    token,
  };
const isIndividual = Boolean(user?.is_individual)
const isAdmin = Boolean(user?.is_admin)
  const [permissions, setPermissions] = useState();

  // Function to manually update permissions when login is successful
  const updatePermissions = () => {
    const updatedPermissions = Cookies.get("permissions") ? JSON.parse(Cookies.get("permissions")) : "";
    setPermissions(updatedPermissions);
  };

  useEffect(() => {
      updatePermissions();
  }, []);

  return (
    <div>
      <Router basename="/">
        <Routes>
          {authRoute(Route, setPermissions)}
          <Route
            path="/add-group"
            element={
              // <ProtectedRoute>
              <AddFirstGroup />
              // </ProtectedRoute>
            }
          />
{/* inner routes----------------------------------------- start */}
        {isIndividual?  <Route path="/" element={ <IndividualLayout /> } >
            <Route
              path="/"
              element={
                <ProtectedRoute>
   {  isAdmin ?    <IndividualDashboard title="Dashboard" />:<MemberDetailIndividual title="Dashboard" /> }
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
  {  isAdmin ?    <IndividualDashboard title="Dashboard" />:<MemberDetailIndividual title="Dashboard" /> }
                </ProtectedRoute>
              }
            />

          
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile title="Profile" />
                </ProtectedRoute>
              }
            />
            {isAdmin&& individualRoutes(Route, permissions)}
            {/* <Route
            path="/IndivisualPlans"
            element={
              // <ProtectedRoute>
                <IndivisualPlans auth={auth} token={token} title="Plans" />
              // </ProtectedRoute>
            }
          /> */}
          </Route>
          :
            <Route path="/" element={ <Layout />} >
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

            { organizationRoute(Route, permissions)}
            {groupRoute(Route, permissions)}
            {memberRoutes(Route, permissions)}
            {archiveRoutes(Route, permissions)}
            {roles_PermissionsRoutes(Route, permissions)}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile title="Profile" />
                </ProtectedRoute>
              }
            />
          </Route>}
{/* inner routes-----------------------------------------end */}   
          <Route
            path="/IndivisualPlans"
            element={
              <ProtectedRoute>
                <IndivisualPlans auth={auth} token={token} title="Plans" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/plans"
            element={
              <ProtectedRoute>
                <Plans auth={auth} token={token} title="Plans" />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Unauthorized />} />
        </Routes>
      </Router>
    </div>
  );
};

export default App;
