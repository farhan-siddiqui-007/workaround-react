import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { assets_url } from "../../../Data";

const Sidebar = () => {
  const [toggle, settoggle] = useState("");
  const location = useLocation();

  // Function to toggle menus
  const handleToggle = (ele) => {
    if (toggle === ele) {
      settoggle(""); // Close if already open
    } else {
      settoggle(ele); // Open new one
    }
  };

  // useEffect to set the active menu based on current route
  useEffect(() => {
    // Check the current path and determine which menu to expand
    if (location.pathname.includes("/organization")) {
      settoggle("org");
    } else if (location.pathname.includes("/member")) {
      settoggle("members");
    } else if (location.pathname.includes("/group")) {
      settoggle("group");
    }
  }, [location.pathname]); // Runs when location.pathname changes

  return (
    <div className="sidebar p-2 border-end border-dark shadow bg-c-body">
      <div className="wrap col-md-6 mx-auto my-3">
        <img src={`${assets_url}/media/logo-icon.png`} className="img-fluid w-100" alt="" />
      </div>
      <ul className="list-unstyled mt-5">
        <li className="fs-12">
          <NavLink to="/dashboard" className="fw-bold">
            Dashboard
          </NavLink>
        </li>

        {/* Organization Management */}
        <li className="fs-12">
          <span
            className="fw-bold"
            onClick={() => handleToggle("org")}
          >
            Organization Management
          </span>
          <ul className={`list-unstyled mt-2 animate__animated animate__flipInX animate__faster ${toggle === "org" ? "" : "collapse"}`}>
            <li className="fs-12">
              <NavLink to="/organization/profile">Profile Setting</NavLink>
            </li>
            <li className="fs-12">
              <NavLink to="/plans">Subscription Plan</NavLink>
            </li>
            <li className="fs-12">
              <NavLink to="/organization/payment-history">Payment History</NavLink>
            </li>
          </ul>
        </li>

        {/* Members Management */}
        <li className="fs-12">
          <span
            className="fw-bold"
            onClick={() => handleToggle("members")}
          >
            Members Management
          </span>
          <ul className={`list-unstyled mt-2 animate__animated animate__flipInX animate__faster ${toggle === "members" ? "" : "collapse"}`}>
            <li className="fs-12">
              <NavLink to="/member/add">Invite Member</NavLink>
            </li>
            <li className="fs-12">
              <NavLink to="/subscription-plan">Approvals</NavLink>
            </li>
            <li className="fs-12">
              <NavLink to="/members">Members List</NavLink>
            </li>
          </ul>
        </li>

        {/* Group Management */}
        <li className="fs-12">
          <span
            className="fw-bold"
            onClick={() => handleToggle("group")}
          >
            Group Management
          </span>
          <ul className={`list-unstyled mt-2 animate__animated animate__flipInX animate__faster ${toggle === "group" ? "" : "collapse"}`}>
            <li className="fs-12">
              <NavLink to="/group/create">Add Group</NavLink>
            </li>
            <li className="fs-12">
              <NavLink to="/group/dashboard">Dashboard</NavLink>
            </li>
            <li className="fs-12">
              <NavLink to="/groups">Manage Groups</NavLink>
            </li>
          </ul>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
