import React, { useEffect, useState } from "react";
import "../../assets/css/db.css";
import Sidebar from "./partials/Sidebar";
import { Outlet } from "react-router-dom";
import Top from "./partials/Top";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
// import 'sweetalert2/src/sweetalert2.scss'
import $ from "jquery";

const Layout = () => {
  const user = Cookies.get("user") ? JSON.parse(Cookies.get("user")) : "";
  const organization = Cookies.get("organization") ? JSON.parse(Cookies.get("organization")) : "";
  const token = Cookies.get("token") ? Cookies.get("token") : "";
  const auth = {
    user,
    organization,
    token,
  };
  useEffect(() => {
    if (!organization?.plan_id) {
      window.location.href = "/plans";
    } else {
    }
  }, []);
  $(".customDD").on("click", function () {
    $(this).find("ul").slideToggle();
  });
  const [childTitle, setchildTitle] = useState("Default");

  return (
    <>
      {organization?.plan_id && (
        <div className="db">
          <div className="parent-wrap">
            <div className="layout">
              <Sidebar />
              <div className="main p-3">
                <Top auth={auth} title={childTitle} />
                <div className="content pt-3">
                  <Outlet context={{ setchildTitle, auth }} />
                </div>
              </div>
            </div>
          </div>
          {/* <Outlet context={{ setchildTitle }} /> */}
        </div>
      )}
    </>
  );
};

export default Layout;
