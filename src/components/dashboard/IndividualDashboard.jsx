import React, { useEffect, useState } from "react";
import "../../assets/css/db.css";
import { api_url, assets_url } from "../../Data";
import { Link, useOutletContext } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { formatDate, logout } from "../../assets/js/custom";
import Loader from "../Loader";
import { requestNotificationPermission } from './../../assets/js/firebase';

const IndividualDashboard = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [data, setdata] = useState([]);
  const [loader, setloader] = useState(false);
  const [notifications, setnotifications] = useState([]);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [pendingCount, setpendingCount] = useState(0);
  let token = Cookies.get("token");
  let subscription = Cookies.get("subscription");
  useEffect(()=>{
    setSubscriptionData(JSON.parse(subscription))
  },[subscription])
  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);
console.log("auth---------------",subscriptionData)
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
        // console.log(res.data);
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
        <div className="col-md-12 p-0">
          {/* First Row - 3 divs */}
          <div className="row mb-4">
            {/* Active Members */}
            <div className="col-md-4 mb-4">
              <div 
                style={{height:"200px"}}
                className="card p-4 bg-c-gradient1 text-white border-radius-10">
                <Link to="/members">
                  <h3 className="mb-4 fw-semibold text-start">Active Members</h3>
                  <div className="d-flex justify-content-between align-items-end">
                    <i className="fa-solid fa-chart-line fs-72"></i>
                    <h1 className="fs-1 fw-semibold m-0">{data?.active_members?.length||0}</h1>
                  </div>
                </Link>
              </div>
            </div>

            {/* Pending Approvals */}
            <div className="col-md-4 mb-4">
              <div 
                style={{height:"200px"}}
                className="card p-4 bg-c-gradient text-white border-radius-10">
                <Link to="/members/approval">
                  <h3 className="mb-4 fw-semibold  text-start">Pending Approvals</h3>
                  <div className="d-flex justify-content-between align-items-end">
                    <i className="fa-solid fa-person-circle-check fs-72"></i>
                    <h1  className="fs-1 fw-semibold m-0">{pendingCount}</h1>
                  </div>
                </Link>
              </div>
            </div>

            {/* Recent Notifications - Detailed List */}
            <div className="col-md-4 mb-4">
              <div 
                style={{height:"200px"}}
                className="card p-0 bg-white text-dark border-radius-10">
                <div className="notifications" style={{height:"100%", overflow:"hidden"}}>
                  <ul className="list-group">
                    <li className="list-group-item fw-bold bg-c-gradient1 text-white">
                      <i className="fa-regular fs-4 fa-bell mr-2"></i> <span className="fs-4 ml-2">Recent Notifications</span>
                    </li>
                    {notifications.length > 0 ? (
                      <>
                        {notifications?.slice(-3).map((noti, index) => {
                          return (
                            <li key={index} className="list-group-item fs-12">
                              <p className="m-0 fs-12 fw-semibold">{noti.data.title}</p>
                              <p className="m-0 fs-12">{noti.data.description}</p>
                              <p className="m-0 small text-end">{formatDate(noti.updated_at)}</p>
                            </li>
                          );
                        })}
                      </>
                    ) : (
                      <li className="list-group-item fs-12 text-center">No recent notifications.</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Second Row - 2 divs */}
          <div className="row mb-4">
            {/* Add Member */}
            <div className="col-md-4 mb-4">
              <div 
                style={{height:"200px"}}
                className="card p-4 d-flex justify-content-center align-items-center text-center bg-c-gradient1 text-white border-radius-10">
                <Link to="/member/add">
                  <h3 className=" fw-semibold">Add Member</h3>
                  {/* <div className="d-flex justify-content-center align-items-center">
                    <i className="fa-solid fa-user-plus fs-72 me-3"></i>
                    <h2 className="m-0">Add</h2>
                  </div> */}
                </Link>
              </div>
            </div>

            {/* Current Subscription */}
            <div className="col-md-8 mb-4">
              <div 
                style={{height:"200px"}}
                className="card    text-white border-radius-10">
                <Link to="/subscription">
                  <h3 className="mb-3 p-4 py-3 rounded-top text-left fw-semibold bg-c-gradient">Current Plan</h3>
                  <div className="d-flex p-4 justify-content-center align-items-center">
                    {/* <i className="fa-solid fa-credit-card fs-72 me-3"></i> */}
                    <h2 style={{fontSize:"2rem",color:"#4A4A4A"}} className="m-0 text-center  fw-regular">{subscriptionData?.quantity||0} Users</h2>
                  </div>
                </Link>
              </div>
            </div>
          </div>
          <div>
            {/* Member Listing Section */}
            <div className="row mb-4">
              <div className="col-12">
                <div className="card border border-light-gray bg-white border-radius-10">
                  <div className="card-body p-4">
                    <h2 className="mb-4 fw-semibold text-dark">
                      {/* <i className="fa-solid fa-users me-2"></i> */}
                      Members
                    </h2>
                    
                    {data?.active_members && data.active_members?.length > 0 ? (
                      <div className="member-list-container">
                        <div className="d-flex flex-wrap gap-4">
                          {data.active_members.slice(0, 8).map((member, index) => (
                            <div key={index} className="member-item d-flex flex-column justify-content-center align-items-center text-center">
                              <div className="member-avatar mb-2">
                                {member.profile_image ? (
                                  <img 
                                    src={`${assets_url}${member.profile_image}`} 
                                    alt={member.name}
                                    className="rounded-circle"
                                    style={{
                                      width: '70px',
                                      height: '70px',
                                      objectFit: 'cover',
                                      border: '3px solid #e9ecef'
                                    }}
                                  />
                                ) : (
                                  <div 
                                    className="rounded-circle d-flex align-items-center justify-content-center"
                                    style={{
                                      width: '70px',
                                      height: '70px',
                                      backgroundColor: '#f8f9fa',
                                      border: '3px solid #e9ecef',
                                      color: '#6c757d'
                                    }}
                                  >
                                    <i className="fa-solid fa-user fs-4"></i>
                                  </div>
                                )}
                              </div>
                              <div className="member-name">
                                <p  className="mb-0  fw-medium text-dark" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
                                  {member.name || 'Unknown'}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {data.active_members.length > 8 && (
                          <div className="text-center mt-3">
                            <Link to="/members" className="btn btn-sm btn-outline-primary">
                              View All Members ({data.active_members.length})
                            </Link>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <i className="fa-solid fa-users fs-1 text-muted mb-3"></i>
                        <p className="text-muted mb-0">No members found</p>
                        <Link to="/member/add" className="btn  bg-c-gradient1 text-white btn-sm mt-2">
                          Add First Member
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IndividualDashboard;



