import React, { useEffect, useState } from "react";
import "../../assets/css/db.css";
import { Outlet } from "react-router-dom";
import Top from "./partials/Top";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
// import 'sweetalert2/src/sweetalert2.scss'
import $ from "jquery";
import { api_url } from "../../Data";
import axios from "axios";
import IndividualSidebar from "./partials/IndividualSidebar";

const IndividualLayout = () => {
  const getCookies = () => {};
  const user = Cookies.get("user") ? JSON.parse(Cookies.get("user")) : "";
  const organization = Cookies.get("organization") ? JSON.parse(Cookies.get("organization")) : "";
  const permissions = Cookies.get("permissions") ? JSON.parse(Cookies.get("permissions")) : "";
  const token = Cookies.get("token") ? Cookies.get("token") : "";
  const [auth, setauth] = useState({
    user,
    organization,
    token,
    permissions,
  });

  const getGroupsByMemberId = async () => {
    let url = api_url + `/members/group/get`;
    try {
      const response = await axios.post(
        url,
        {
          user_id: user.id,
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
        setauth({ ...auth, groups: res.data });
      }
    } catch (error) {}
  };

  useEffect(() => {
    if (!organization?.plan_id) {
      window.location.href = "/IndivisualPlans";
    } else {

    }

    // getGroupsByMemberId();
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
              <IndividualSidebar auth={auth} />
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

export default IndividualLayout;
