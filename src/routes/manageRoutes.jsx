import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import Cookies from "js-cookie";

let organization = Cookies.get("organization");
if (organization) {
  organization = JSON.parse(organization);
}

export const isAuthenticated = () => {
  let token = Cookies.get("token");
  return !!token;
};

export const ProtectedRoute = ({ children }) => {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/login" />;
  }

  // if (organization?.plan_id && location.pathname === "/plans") {
  //   return <Navigate to="/dashboard" />;
  // }

  // return children;
  return React.cloneElement(children, { title: children.props.title });
};

export const RedirectRoute = ({ children }) => {
  if (isAuthenticated()) {
    return <Navigate to="/dashboard/" />;
  }

  return children;
};
