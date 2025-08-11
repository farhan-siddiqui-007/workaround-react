import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { api_url, assets_url } from "../../../Data";
import Modal from "react-responsive-modal";
import { useFormik } from "formik";
import { bugReport } from "../../../schemas/Validation";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import FieldError from "../../partials/FieldError";
import Loader from "../../Loader";
import Submit_Button from "../../partials/Submit_Button";

const IndividualSidebar = ({ auth }) => {
  const [toggle, settoggle] = useState("");
  const location = useLocation();
  const [open, setopen] = useState(false);
  const [loader, setloader] = useState(false);
  const isAdmin = Boolean(auth?.user?.is_admin)
  // Function to toggle menus
  const handleToggle = (ele) => {
    if (toggle === ele) {
      if (ele == "accounts") {
        settoggle("org");
      } else {
        settoggle(""); // Close if already open
      }
    } else {
      settoggle(ele); // Open new one
    }
  };

  useEffect(() => {
    if (location.pathname.startsWith("/organization")) {
      settoggle("org");
    } else if (location.pathname.startsWith("/members")) {
      settoggle("members");
    } else if (location.pathname.startsWith("/group")) {
      settoggle("group");
    } else if (location.pathname.startsWith("/archive")) {
      settoggle("archive"); // Archive data ko toggle karo
    }
  }, [location.pathname]);

  const bugInitials = {
    subject: "",
    bug: "",
    priority: "",
  };
  const bug_formik = useFormik({
    initialValues: bugInitials,
    validationSchema: bugReport,
    onSubmit: async (values) => {
      setloader(true);
      let url = api_url + "/support/ticket";
      const formData = new FormData();
      formData.append("user_id", auth.user.id);
      formData.append("subject", values.subject);
      formData.append("reason", values.bug);
      formData.append("priority", values.priority);
      values.attachment && formData.append("file", values.attachment ?? null);

      try {
        const response = await axios.post(url, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${auth.token}`,
          },
        });
        if (response.data.success) {
          toast("Ticket submitted successfully!", {
            position: "bottom-right",
            autoClose: 3000,
            theme: "dark",
            className: "bg-c-gradient",
          });
          setloader(false);
          setopen(false);
        }
      } catch (error) {
        toast(error.message, {
          position: "bottom-right",
          autoClose: 3000,
          theme: "dark",
          className: "bg-danger",
        });
        setloader(false);
      }
    },
  });

  return (
    <>
      <div className="sidebar-individual sidebar position-relative p-2 border-end border-dark shadow bg-c-body">
        <div className="wrap col-md-6 mx-auto my-3">
          <img src={`${assets_url}/media/logo-icon.png`} className="img-fluid w-100" alt="" />
        </div>
        <ul className="list-unstyled mt-5">
          <li className="fs-12 ">
            <NavLink
              to="/dashboard"
              onClick={() => {
                settoggle("");
              }}
              className="fw-bold d-block text-white p-4 rounded-pill"
            >
              Dashboard
            </NavLink>
          </li>
          <li className="fs-12">
            <NavLink
              to="/profile"
              onClick={() => {
                settoggle("");
              }}
              className="fw-bold d-block text-white p-4 rounded-pill"
            >
              Manage Profile
            </NavLink>
          </li>
          {/* add member----- */}
{  isAdmin &&        <li className="fs-12">
            <NavLink
              to="/member/add"
              onClick={() => {
                settoggle("");
              }}
              className="fw-bold d-block text-white p-4 rounded-pill"
            >
              Add Member
            </NavLink>
          </li>}
          {/* memebers list----- */}
   {  isAdmin &&     <li className="fs-12">
            <NavLink
              to="members"
              onClick={() => {
                settoggle("");
              }}
              className="fw-bold d-block text-white p-4 rounded-pill"
            >
             Members List
            </NavLink>
          </li>}
          {/* Payment History list----- */}
       { isAdmin &&  <li className="fs-12">
            <NavLink
              to="/payment-history"
              onClick={() => {
                settoggle("");
              }}
              className="fw-bold d-block text-white p-4 rounded-pill"
            >
             Payment History
            </NavLink>
          </li>}
          {/* Organization Management */}
          {/* {(auth?.permissions?.organization_profile_view || auth?.permissions?.upgrade_plan || auth?.permissions?.view_transaction) && (
            <li className="fs-12">
              <span className="fw-bold" onClick={() => handleToggle("org")}>
                Organization Management
              </span>
              <ul className={`list-unstyled my-2 animate__animated animate__flipInX animate__faster ${toggle === "org" || toggle === "accounts" ? "" : "collapse"}`}>
                {auth?.permissions?.organization_profile_view && (
                  <li className="fs-12">
                    <NavLink to="/organization/profile">Profile Setting</NavLink>
                  </li>
                )}
                <li className="fs-12">
                  <span className="inner d-flex justify-content-between align-items-center" onClick={() => handleToggle("accounts")}>
                    Accounts <i className={`fa-solid ${toggle === "accounts" ? "fa-chevron-up" : "fa-chevron-down"}`}></i>
                  </span>
                  <ul className={`list-unstyled mt-2 animate__animated animate__flipInX animate__faster ${toggle === "accounts" ? "" : "collapse"}`}>
                    {auth?.permissions?.upgrade_plan && (
                      <li className="fs-12">
                        <NavLink to="/organization/upgrade-plan">Upgrade Plan</NavLink>
                      </li>
                    )}
                    {auth?.permissions?.view_transaction && (
                      <li className="fs-12">
                        <NavLink to="/organization/payment-history">Payment History</NavLink>
                      </li>
                    )}
                  </ul>
                </li>
              </ul>
            </li>
          )} */}

          {/* Members Management */}
          {/* {auth?.permissions?.member_management && (auth?.permissions?.create_member || auth?.permissions?.update_member_status || auth?.permissions?.view_member) && (
            <li className="fs-12">
              <span className="fw-bold" onClick={() => handleToggle("members")}>
                Members Management
              </span>
              {auth?.permissions?.member_management && (
                <ul className={`list-unstyled my-2 animate__animated animate__flipInX animate__faster ${toggle === "members" ? "" : "collapse"}`}>
                  {auth?.permissions?.create_member && (
                    <li className="fs-12">
                      <NavLink to="/member/add">Add Member</NavLink>
                    </li>
                  )}
                  {auth?.permissions?.update_member_status && (
                    <li className="fs-12">
                      <NavLink to="/members/approval">Approvals</NavLink>
                    </li>
                  )}
                  {auth?.permissions?.view_member && (
                    <li className="fs-12">
                      <NavLink to="/members">Members List</NavLink>
                    </li>
                  )}
                </ul>
              )}
            </li>
          )} */}
          {/* {(auth?.permissions?.manage_permissions || auth?.permissions?.manage_roles) && (
            <li className="fs-12">
              <NavLink
                to="/assign-permission"
                onClick={() => {
                  settoggle("");
                }}
                className="fw-bold"
              >
                Roles / Permissions
              </NavLink>
            </li>
          )} */}
          {/* Group Management */}
          {/* {(auth?.permissions?.create_group || auth?.permissions?.group_mamagement || auth?.permissions?.view_group) && (
            <li className="fs-12">
              <span className="fw-bold" onClick={() => handleToggle("group")}>
                Group Management
              </span>
              <ul className={`list-unstyled my-2 animate__animated animate__flipInX animate__faster ${toggle === "group" ? "" : "collapse"}`}>
                {auth?.permissions?.create_group && (
                  <li className="fs-12">
                    <NavLink to="/group/create">Add Group</NavLink>
                  </li>
                )}
                {auth?.permissions?.group_management && (
                  <li className="fs-12">
                    <NavLink to="/group/dashboard">Dashboard</NavLink>
                  </li>
                )}
                {auth?.permissions?.view_group && (
                  <li className="fs-12">
                    <NavLink to="/groups">Groups</NavLink>
                  </li>
                )}
                {auth?.permissions && (
                  <li className="fs-12">
                    <NavLink to="/upload-csv">Upload CSV</NavLink>
                  </li>
                )}
              </ul>
            </li>
          )} */}
          {/* {auth?.permissions?.archive && (
            <li className="fs-12">
              <span className="fw-bold" onClick={() => handleToggle("archive")}>
                Archive Data
              </span>
              <ul className={`list-unstyled my-2 animate__animated animate__flipInX animate__faster ${toggle === "archive" ? "" : "collapse"}`}>
                <li className="fs-12">
                  <NavLink to="/archive/members">Members</NavLink>
                </li>
                <li className="fs-12">
                  <NavLink to="/archive/markers">Markers</NavLink>
                </li>
              </ul>
            </li>
          )} */}
        </ul>
        <button
          type="button"
          onClick={() => {
            setopen(true);
          }}
          className="bottom-0 btn btn-c-secondary mb-4 position-absolute start-50 translate-middle-x w-75"
        >
          Support Ticket <i className="fa-solid fa-bug"></i>
        </button>
        <Modal
          open={open}
          onClose={() => {
            setopen(false);
          }}
          center
          classNames={{ overlay: "", modal: "col-md-4 border-radius-10" }}
        >
          <h5 className="m-0">Support Ticket</h5>
          <hr />
          <div className="card border-0">
            <form onSubmit={bug_formik.handleSubmit}>
              <div className="bug">
                <div className="group mb-2">
                  <label htmlFor="subject" className="small">
                    Subject
                  </label>
                  <input type="text" name="subject" value={bug_formik.subject} onChange={bug_formik.handleChange} className="form-control" />
                  <FieldError field="subject" formik={bug_formik} />
                </div>
                <div className="group mb-2">
                  <label htmlFor="bug" className="small">
                    Write Details
                  </label>
                  <textarea name="bug" value={bug_formik.bug} onChange={bug_formik.handleChange} rows={5} className="form-control"></textarea>
                  <FieldError field="bug" formik={bug_formik} />
                </div>
                <div className="row">
                  <div className="col-md-6">
                    <div className="group mb-2">
                      <label htmlFor="priority" className="small">
                        Priority
                      </label>
                      <select name="priority" className="form-select" value={bug_formik.priority} onChange={bug_formik.handleChange}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="group mb-2">
                      <label htmlFor="attachment" className="small">
                        Attachment
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        className="form-control"
                        name="attachment"
                        onChange={(event) => {
                          bug_formik.setFieldValue("attachment", event.currentTarget.files[0]);
                        }}
                      />
                    </div>
                  </div>
                </div>
                <hr />
                <div className="text-center">
                  <Submit_Button text={"Submit"} classes={"btn btn-c-primary"} btnLoader={loader} />
                </div>
              </div>
            </form>
          </div>
        </Modal>
        <ToastContainer />
      </div>
    </>
  );
};

export default IndividualSidebar;
