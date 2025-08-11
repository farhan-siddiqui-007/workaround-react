import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import Cookies from "js-cookie";
import { api_url } from "../Data";
import axios from "axios";
import Loader from "../components/Loader";

let organization = Cookies.get("organization");
if (organization) {
  organization = JSON.parse(organization);
}

export const isAuthenticated = () => {
  let token = Cookies.get("token");
  return !!token;
};
const getAllGroups = async (id) => {
  let organization = Cookies.get("organization");
  if (organization) {
    organization = JSON.parse(organization);
  }

  let url = api_url + `/groups`;
  const token = Cookies.get("token");
  try {
    const response = await axios.post(
      url,
      {
        organization_id: organization.id,
      },
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const res = response.data;
    if (res.success) {
      return res.data;
    }
  } catch (error) {}
};

// var aaa = 0;
export const ProtectedRoute = ({ children }) => {
  const [loader, setloader] = useState(false);
  const [groupRedirect, setgroupRedirect] = useState(false);
  useEffect(() => {
    const fetchGroup = async () => {
      setloader(true);
      const res = await getAllGroups(organization?.id);
      if (organization?.plan_id && res?.length == 0) {
        // setgroupRedirect(true);
      }
      setloader(false);
    };
    fetchGroup();
  }, []);

  if (loader) {
    return <Loader />;
  }
  if (!isAuthenticated()) {
    return <Navigate to="/login" />;
  }

  if (groupRedirect) {
    return <Navigate to="/add-group" />;
  }
  return React.cloneElement(children, { title: children.props.title });
};

export const RedirectRoute = ({ children }) => {
  if (isAuthenticated()) {
    return <Navigate to="/dashboard/" />;
  }

  return children;
};
