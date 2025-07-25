import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { formatDate, logout } from "../../../assets/js/custom";
import { api_url } from "../../../Data";
import axios from "axios";

const Top = ({ title, auth }) => {
  const [notifications, setnotifications] = useState([]);
  const [showNotification, setshowNotification] = useState('temp');
  const getNotifications = async () => {
    const url = api_url + `/notifications/get-unread-notifications`;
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
  const markAllAsRead = async () => {
    const url = api_url + `/notifications/mark-as-read`;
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
      if (res.status == "success") {
        setnotifications([]);
      }
    } catch (error) {}
  };
  const location = useLocation(); // Gets the current route location

  
  useEffect(() => {
    getNotifications();
  }, [location]);
  useEffect(() => {
    if (showNotification == false) {
      
      markAllAsRead();
    }
    
  }, [showNotification]);

  const notificationRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setshowNotification(false);
      }
    };

    // Attach the event listener
    document.addEventListener("mousedown", handleClickOutside);

    // Cleanup the event listener
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  return (
    <div>
      <div className="top row bg-c-body border-radius-10 text-white px-3">
        <div className="d-flex justify-content-between align-items-center col-md-12">
          <h6 className="m-0">{title}</h6>

          <div className="wrap d-flex align-items-center gap-1">
            <div className="notification-wrap position-relative">
              <i
                className={`fa-solid fa-bell fs-12 w-20px text-center ${notifications?.length > 0 ? "bellNoti" : ""}`}
                onClick={() => {
                  setshowNotification(showNotification == "temp" || showNotification == false ? true : false);
                }}
              ></i>
              {showNotification == true && (
                <div className="notification-box shadow" ref={notificationRef}>
                  <ul className="list-group">
                    <li className="list-group-item fw-bold">Notifications</li>
                    {notifications.length > 0 ? (
                      <>
                        {notifications?.map((noti, index) => {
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
                      <li className="list-group-item fs-12 text-center">No new notifications.</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
            <div className="dropdown">
              <a className="btn dropdown-toggle btn-sm fs-12 text-white" href="#" role="button" id="dropdownMenuLink" data-bs-toggle="dropdown" aria-expanded="false">
                <img src={auth.user.image ? auth.user.image : "/assets/media/avatar.webp"} className="me-1 header-avatar img-fluid w-30px aspect-ratio-1 rounded-circle border border-white" alt="header-avatar" /> Greetings {auth.user.name?.split(" ")[0]}
              </a>

              <ul className="dropdown-menu" aria-labelledby="dropdownMenuLink">
                <li>
                  <Link className="btn fs-12" to={"/profile"}>
                    Profile
                  </Link>
                </li>
                <li>
                  <button
                    className="btn fs-12"
                    onClick={() => {
                      logout(auth.token);
                    }}
                  >
                    Logout
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Top;
