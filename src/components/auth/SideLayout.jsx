import React from "react";
import { Link } from "react-router-dom";

const SideLayout = ({ children }) => {
  return (
    <div>
      <div className="side-layout">
        <div className="row h-100 align-items-center">
          <div className={`col-md-5 p-0 side-image h-100 bg-c-body p-5 d-flex align-items-center justify-content-center`} style={{ transition: ".3s" }}>
            <div className="wrap">
              <div className={`logo-wrap mx-auto big`}>
                <img src="/assets/media/logo.png" className="img-fluid" alt="" />
              </div>
              <div className="text-center mt-4">
                <Link className="btn bg-c-gradient text-white" to={"/login"}>
                  Back To Login
                </Link>
              </div>
            </div>
          </div>
          <div className="col-md-7 py-5 h-100 overflow-y-scroll">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default SideLayout;
