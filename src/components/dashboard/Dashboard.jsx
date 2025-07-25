import React, { useEffect, useState } from "react";
import "../../assets/css/db.css";
import { api_url, assets_url } from "../../Data";
import { Link, useOutletContext } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { formatDate, logout } from "../../assets/js/custom";
import Loader from "../Loader";

const Dashboard = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [data, setdata] = useState([]);
  const [loader, setloader] = useState(false);
  const [notifications, setnotifications] = useState([]);
  const [pendingCount, setpendingCount] = useState(0);
  let token = Cookies.get("token");
  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  const getDashboardData = async () => {
    setloader(true);
    const url = api_url + `/organization/dashboard`;
    try {
      const response = await axios.post(
        url,
        { organization_id: auth.organization.id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      const res = response.data;
      if (res.success) {
        setdata(res.data);
      }
    } catch (error) {}
    setloader(false);
  };
  const getReadNotifications = async () => {
    const url = api_url + `/notifications/get-read-notifications`;
    try {
      const response = await axios.post(
        url,
        {},
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      const res = response.data;
      setnotifications(res.data);
    } catch (error) {}
  };

  const getAllGroupMembers = async () => {
    let url = `${api_url}/groups/organization/members`;
    try {
      const response = await axios.post(
        url,
        { organization_id: auth.organization.id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      const pendingAndRejected = response.data?.data.filter((item) => item.status == 0 || item.status == 2);
      setpendingCount(pendingAndRejected.length);
    } catch (error) {}
  };
  useEffect(() => {
    getDashboardData();
    getReadNotifications();
    getAllGroupMembers();
  }, []);

  return (
    <div>
      {loader && <Loader />}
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
          <div className="row ">
            <div className="col-md-4 mb-4">
              <div className="card p-4 text-center bg-c-gradient text-white border-radius-10">
                <Link to="/group/dashboard">
                  <div className="d-flex justify-content-between">
                    <i className="align-content-center fa-solid fa-people-line fs-72"></i>
                    <div className="wrap">
                      <h6>Total Groups</h6>
                      <h2 className="fs-1 fw-bold">{data?.groups?.length}</h2>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card p-4 text-center bg-c-gradient1 text-white border-radius-10">
                <Link to="/members">
                  <div className="d-flex justify-content-between">
                    <i className="align-content-center fa-solid fa-chart-line fs-72"></i>
                    <div className="wrap">
                      <h6>Active Members</h6>
                      <h2 className="fs-1 fw-bold">{data?.active_members?.length}</h2>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card p-4 text-center bg-c-gradient text-white border-radius-10">
                <Link to="/members/approval">
                  <div className="d-flex justify-content-between">
                    <i className="align-content-center fa-solid fa-person-circle-check fs-72"></i>
                    <div className="wrap">
                      <h6>Pending Approvals</h6>
                      <h2 className="fs-1 fw-bold">{pendingCount}</h2>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card p-4 text-center bg-c-gradient text-white border-radius-10">
                <Link to="/group/create">
                  <div className="text-center">
                    <h2 className="my-3">Add Group</h2>
                  </div>
                </Link>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card p-4 text-center bg-c-gradient1 text-white border-radius-10">
                <Link to="/member/add">
                  <div className="text-center">
                    <h2 className="my-3">Add Member</h2>
                  </div>
                </Link>
              </div>
            </div>
            {/* <div className="col-md-4 mb-4">
              <div className="card p-4 text-center bg-c-gradient text-white border-radius-10">
                <Link to="/organization/payment-history">
                  <div className="text-center">
                    <h2 className="my-3">Payment History</h2>
                  </div>
                </Link>
              </div>
            </div> */}
          </div>
        </div>
        <div className="col-md-3 p-0">
          <div className="notifications mb-4">
            <ul className="list-group">
              <li className="list-group-item fw-bold bg-c-gradient1 text-white">
                <i className="fa-regular fa-bell"></i> Recent Notifications
              </li>
              {notifications.length > 0 ? (
                <>
                  {notifications?.slice(-5).map((noti, index) => {
                    return (
                      <li key={index} className="list-group-item fs-12">
                        <p className="m-0 fs-12 fw-semibold">{noti.data.title}</p>
                        <p className="m-0 fs-12">{noti.data.description}</p>
                        <p className="m-0 small text-end">{formatDate(noti.updated_at)}</p>
                      </li>
                    );
                  })}

                  {/* <li className="list-group-item fs-12">
                          <Link to={"/notifications"} className="btn btn-c-accent2 w-100 btn-sm">
                            View All
                          </Link>
                        </li> */}
                </>
              ) : (
                <li className="list-group-item fs-12 text-center">No recent notifications.</li>
              )}
            </ul>
          </div>
          {/* <div className="active-plan p-3 bg-c-gradient border-radius-10 text-white text-center">
            <h6>Active Plan</h6>
            <h5 className="fw-bold">{auth?.organization?.plan_name}</h5>
            <p className="small">Valid Till : {auth?.organization?.expires_at}</p>
            <Link to={"/organization/upgrade-plan"} className="btn btn-c-secondary btn-sm w-100">
              Upgrade Plan
            </Link>
          </div> */}
          <div className="announcements mb-4 d-none">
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
