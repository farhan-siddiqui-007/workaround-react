import React from "react";
import { Link } from "react-router-dom";
import { logout } from "../../../assets/js/custom";

const Top = ({ title, auth }) => {
  return (
    <div>
      <div className="top row bg-c-body border-radius-10 text-white px-3">
        <div className="d-flex justify-content-between align-items-center col-md-12">
          <h6 className="m-0">{title}</h6>

          <div className="wrap d-flex align-items-center gap-1">
            <i className="fa-solid fa-bell fs-12"></i>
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
