import React, { useEffect, useState } from "react";
import "../../assets/css/db.css";
import { api_url, assets_url } from "../../Data";
import { Link, useOutletContext } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { logout } from "../../assets/js/custom";

const Dashboard = ({ title }) => {
  const { setchildTitle,auth } = useOutletContext();
  let token = Cookies.get("token");
  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  return (
    <div>
      <div className="wrap temp text-center d-none">
        <h1 className="text-white">Dashboard Screen</h1>
        <button
          className="btn btn-danger"
          onClick={() => {
            logout(token);
          }}
        >
          Logout
        </button>
      </div>
      <div className="row d-nonee">
        <div className="col-md-9 p-0">
          <div className="row flex-column justify-content-between h-100 gap-3">
            <div className="col-md-4">
              <div className="card p-4 text-center bg-c-gradient text-white border-radius-10">
                <Link to="">
                  <div className="d-flex justify-content-between">
                    <i className="align-content-center fa-solid fa-people-line fs-72"></i>
                    <div className="wrap">
                      <h6>Total Groups</h6>
                      <h2 className="fs-1 fw-bold">19</h2>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card p-4 text-center bg-c-gradient1 text-white border-radius-10">
                <Link to="">
                  <div className="d-flex justify-content-between">
                    <i className="align-content-center fa-solid fa-chart-line fs-72"></i>
                    <div className="wrap">
                      <h6>Active Members</h6>
                      <h2 className="fs-1 fw-bold">19</h2>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card p-4 text-center bg-c-gradient text-white border-radius-10">
                <Link to="">
                  <div className="d-flex justify-content-between">
                    <i className="align-content-center fa-solid fa-person-circle-check fs-72"></i>
                    <div className="wrap">
                      <h6>Member Approvals</h6>
                      <h2 className="fs-1 fw-bold">19</h2>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 p-0">
          <div className="notifications mb-4">
            <ul className="list-group">
              <li className="list-group-item fw-bold bg-c-gradient1 text-white">
                <i className="fa-regular fa-bell"></i> Recent Notifications
              </li>
              <li className="list-group-item fs-12 bg-tran">A second item</li>
              <li className="list-group-item fs-12 bg-tran">A third item</li>
              <li className="list-group-item fs-12 bg-tran">A fourth item</li>
              <li className="list-group-item fs-12 bg-tran">And a fifth one</li>
            </ul>
          </div>
          <div className="announcements mb-4">
            <ul className="list-group">
              <li className="list-group-item fw-bold bg-c-gradient1 text-white">
                <i className="fa-solid fa-bullhorn"></i> Announcements
              </li>
              <li className="list-group-item fs-12 bg-tran">A second item</li>
              <li className="list-group-item fs-12 bg-tran">A third item</li>
              <li className="list-group-item fs-12 bg-tran">A fourth item</li>
              <li className="list-group-item fs-12 bg-tran">And a fifth one</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
