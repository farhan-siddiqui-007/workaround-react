import { useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { createGroup } from "../../../../schemas/Validation";
import FieldError from "../../../partials/FieldError";
import { api_url } from "../../../../Data";
import axios from "axios";
import { deleteGroup, toastify } from "../../../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import Loader from "../../../Loader";
import AddMembersToGroup from "./AddMembersToGroup";
import AddMemberToGroup from "./AddMemberToGroup";
import Modal from "react-responsive-modal";
import JoinGroup from "./JoinGroup";

const GroupDashboard = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [groups, setgroups] = useState([]);
  const [members, setmembers] = useState([]);
  const [loader, setloader] = useState(false);
  const [addMembersToGroupModal, setaddMembersToGroupModal] = useState(false);
  const [selectedGroup, setselectedGroup] = useState("");
  const [selectedMember, setselectedMember] = useState("");
  const [addMemberToGroupModal, setaddMemberToGroupModal] = useState(false);
  const [joinGroupModal, setjoinGroupModal] = useState(false);
  const [showMembersInModal, setshowMembersInModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  useEffect(() => {
    getGroups();
    getMembers();
  }, []);

  const getGroups = async () => {
    let url = api_url + "/groups";
    setloader(true);
    try {
      const response = await axios.post(
        url,
        { organization_id: auth?.organization?.id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (response.data.success) {
        setgroups(response.data.data);
        // toastify("Group created successfully", "bg-success");
      }
    } catch (error) {
      //   toastify("Something went wrong.", "bg-danger");
    }
    setloader(false);
  };

  const getMembers = async () => {
    let url = `${api_url}/members`;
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
      const removeAdmin = response.data?.data.filter((item) => item.is_admin == 0);
      setmembers(removeAdmin);
    } catch (error) {}
  };

  const navigateGroup = (group) => {
    navigate("/group/detail", { state: { group } });
  };

  return (
    <div>
      {loader && <Loader />}
      <div className="row">
        <div className="col-md-6">
          <div className="wrap overflow-y-scroll card shadow border-radius-10 p-3" style={{ height: "85vh" }}>
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="m-0">Groups</h5>
              <div className="wrap d-flex gap-2">
                <Link to="/group/create" className="btn btn-c-primary btn-sm">
                  Add New Group
                </Link>
                <button
                  className="btn btn-c-accent btn-sm"
                  onClick={() => {
                    setselectedGroup("");
                    setshowMembersInModal(true);
                    setaddMembersToGroupModal(true);
                  }}
                >
                  Add Members To Group
                </button>
              </div>
            </div>
            <hr />
            <div className="row">
              {/* {groups &&
                (auth?.user?.is_admin ? groups : groups.filter((i) => i.status == 1)).map((grp, index) => {
                  return (
                    <div key={index} className="col-md-6 mb-3">
                      <div className="card shadow text-center h-100 position-relative groupCard overflow-hidden border-radius-10 cursor-pointer">
                        {grp.status == 0 && <p className="bg-danger text-white position-absolute start-0 rounded-end p-1 px-2 fs-12 m-0">Inactive</p>}
                        <div
                          className="wrap p-3"
                          onClick={() => {
                            navigateGroup(grp);
                          }}
                        >
                          <div className="image-wrap w-100px aspect-ratio-1 overflow-hidden rounded-circle border border-c-primary mx-auto">
                            <img src={grp.avatar || "assets/media/avatar.webp"} className="img-fluid w-100 h-100 object-fit-cover" alt="group" id="mainImage" />
                          </div>
                          <h6 className="my-2 text-overflow-2 fw-bold">{grp.name}</h6>
                          <p className="text-overflow-2 mb-4 fs-12">{grp.description}</p>
                          <p className="position-absolute bottom-0 w-100 text-center m-0 bg-c-gradient start-50 translate-middle-x text-white fs-12 py-2">
                            <b>{grp?.member_count || 0}</b> Members
                          </p>
                        </div>
                        <div className="position-absolute action end-0 top-0 mt-2 me-3 animate__animated animate__fadeIn">
                          <ul className="list-unstyled">
                            <li>
                              <button
                                type="button"
                                onClick={() => {
                                  navigate("/group/edit", { state: { group: grp } });
                                }}
                                className="btn text-start p-0 text-success rounded-0 w-100 fs-16"
                                data-bs-toggle="tooltip"
                                title="Edit"
                              >
                                <i className="fa-solid fa-pen-to-square"></i>
                              </button>
                            </li>
                            <li>
                              <button
                                type="button"
                                onClick={() => {
                                  deleteGroup(grp.id, auth?.token);
                                }}
                                className="btn text-start text-danger p-0 rounded-0 w-100 fs-16"
                                data-bs-toggle="tooltip"
                                title="Delete"
                              >
                                <i className="fa-solid fa-trash"></i>
                              </button>
                            </li>
                          </ul>
                        </div>
                        <button
                          className="btn position-absolute start-0 top-0 mt-4"
                          onClick={() => {
                            setaddMembersToGroupModal(true);
                            setselectedGroup(grp);
                          }}
                        >
                          <i className="fa-solid fa-gear"></i>
                        </button>
                      </div>
                    </div>
                  );
                })} */}
              {groups &&
                (auth?.user?.is_admin ? groups : groups.filter((i) => i.status == 1)).map((grp, index) => {
                  return (
                    <div key={index} className="col-md-6 mb-3">
                      <div className="card shadow text-center h-100 position-relative groupCard overflow-hidden border-radius-10 cursor-pointer">
                        <div className="hover-wrap animate__animated animate__slideInDown animate__faster">
                          <button
                            className="btn bg-c-accent fs-12 p-1"
                            onClick={() => {
                              navigate("/group/edit", { state: { group: grp } });
                            }}
                          >
                            Manage Group
                          </button>
                          <div className="d-flex justify-content-center gap-2 mt-3">
                            {/* <button
                              className="btn bg-success aspect-ratio-1 text-white btn-sm w-30px"
                              onClick={() => {
                                setshowMembersInModal(false);
                                setaddMembersToGroupModal(true);
                                setselectedGroup(grp);
                              }}
                            >
                              <i className="fa-solid fa-user-plus"></i>
                            </button> */}
                            <button
                              className="btn bg-danger aspect-ratio-1 text-white btn-sm w-30px"
                              onClick={() => {
                                deleteGroup(grp.id, auth?.token);
                              }}
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        </div>
                        {grp.status == 0 && <p className="bg-danger text-white position-absolute start-0 rounded-end p-1 px-2 fs-12 m-0">Inactive</p>}
                        <div
                          className="wrap p-3"
                          onClick={() => {
                            navigateGroup(grp);
                          }}
                        >
                          <div className="image-wrap w-75px aspect-ratio-1 overflow-hidden rounded-circle border border-c-primary mx-auto">
                            <img src={grp.avatar || "/assets/media/avatar.webp"} className="img-fluid w-100 h-100 object-fit-cover" alt="group" id="mainImage" />
                          </div>
                          <h6 className="my-2 text-overflow-2 fw-bold">{grp.name}</h6>
                          <p className="text-overflow-2 mb-4 fs-12">{grp.description}</p>
                          <p className="position-absolute bottom-0 w-100 text-center m-0 bg-c-gradient start-50 translate-middle-x text-white fs-12 py-2">
                            <b>{grp?.member_count || 0}</b> Members
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          {/* <div className="card p-3 border-radius-10 shadow bg-c-accent2 mb-2">
            <div className="d-flex justify-content-between align-items-center">
              <p className="m-0 text-white">Do you have group code?</p>
              <button
                className="btn text-white fw-bold"
                onClick={() => {
                  setjoinGroupModal(true);
                }}
              >
                Join Now
              </button>
            </div>
          </div> */}
          <div className="wrap card shadow border-radius-10 p-3">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="m-0">Members</h5>
              <Link to="/member/add" className="btn btn-c-primary btn-sm">
                Add New Member
              </Link>
            </div>
            <hr />
            <div className="row">
              {members &&
                members.filter(i=>i.status == 1).map((member, index) => {
                  return (
                    <div
                      className="col-md-2 text-center cursor-pointer"
                      key={index}
                      onClick={() => {
                        setselectedMember(member);
                        setaddMemberToGroupModal(true);
                      }}
                    >
                      <div className="wrap rounded-circle overflow-hidden shadow hover-scale">
                        <img src={member.image || "/assets/media/avatar.webp"} className="img-fluid w-100 h-100 object-fit-cover" alt="" />
                      </div>
                      <p className="fs-10 mt-2 fw-bold mb-0">{member.name}</p>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
      <div className="row d-none">
        {groups &&
          (auth?.user?.is_admin ? groups : groups.filter((i) => i.status == 1)).map((grp, index) => {
            return (
              <div key={index} className="col-md-3 mb-3">
                <div className="card shadow text-center h-100 position-relative groupCard overflow-hidden border-radius-10 cursor-pointer">
                  {grp.status == 0 && <p className="bg-danger text-white position-absolute start-0 rounded-end p-1 px-2 fs-12 m-0">Inactive</p>}
                  <div
                    className="wrap p-3"
                    onClick={() => {
                      navigateGroup(grp);
                    }}
                  >
                    <div className="image-wrap w-100px aspect-ratio-1 overflow-hidden rounded-circle border border-c-primary mx-auto">
                      <img src={grp.avatar || "assets/media/avatar.webp"} className="img-fluid w-100 h-100 object-fit-cover" alt="group" id="mainImage" />
                    </div>
                    <h6 className="my-2 text-overflow-2 fw-bold">{grp.name}</h6>
                    <p className="text-overflow-2 mb-4 fs-12">{grp.description}</p>
                    <p className="position-absolute bottom-0 w-100 text-center m-0 bg-c-gradient start-50 translate-middle-x text-white fs-12 py-2">
                      <b>{grp?.member_count || 0}</b> Members
                    </p>
                  </div>
                  <div className="position-absolute action end-0 top-0 mt-2 me-3 animate__animated animate__fadeIn">
                    <ul className="list-unstyled">
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            navigate("/group/edit", { state: { group: grp } });
                          }}
                          className="btn text-start p-0 text-success rounded-0 w-100 fs-16"
                          data-bs-toggle="tooltip"
                          title="Edit"
                        >
                          <i className="fa-solid fa-pen-to-square"></i>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            deleteGroup(grp.id, auth?.token);
                          }}
                          className="btn text-start text-danger p-0 rounded-0 w-100 fs-16"
                          data-bs-toggle="tooltip"
                          title="Delete"
                        >
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </li>
                    </ul>
                  </div>
                  <button
                    className="btn position-absolute start-0 top-0 mt-4"
                    onClick={() => {
                      setaddMembersToGroupModal(true);
                      setselectedGroup(grp);
                    }}
                  >
                    <i className="fa-solid fa-gear"></i>
                  </button>
                </div>
              </div>
            );
          })}
      </div>
      {addMembersToGroupModal && <AddMembersToGroup open={addMembersToGroupModal} setopen={setaddMembersToGroupModal} auth={auth} group={selectedGroup} showMembers={showMembersInModal} />}
      {addMemberToGroupModal && <AddMemberToGroup open={addMemberToGroupModal} setopen={setaddMemberToGroupModal} auth={auth} member={selectedMember} />}
      <Modal
        center
        open={joinGroupModal}
        onClose={() => {
          setjoinGroupModal(false);
        }}
        classNames={{ overlay: "", modal: "col-md-3 border-radius-10" }}
      >
        <JoinGroup auth={auth} />
      </Modal>
    </div>
  );
};

export default GroupDashboard;
