import { useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { useLocation, useOutletContext } from "react-router-dom";
import { createGroup } from "../../../../schemas/Validation";
import FieldError from "../../../partials/FieldError";
import { api_url } from "../../../../Data";
import axios from "axios";
import { getGroupMembers, toastify } from "../../../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import Loader from "../../../Loader";
import { Toggle } from "../../../partials/Toggle";
import SendInvite from "./SendInvite";
import SendCode from "./SendCode";
import Modal from "react-responsive-modal";
import MembersApproval from "../members/MembersApproval";

const EditGroup = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const getState = useLocation()?.state || "";
  // let group = getState?.group || "";
  const getGroupFromLocalStorage = localStorage.getItem("group");
  const [group, setgroup] = useState(getGroupFromLocalStorage ? JSON.parse(getGroupFromLocalStorage) : getState?.group);
  
  const [bannerPreview, setbannerPreview] = useState(group?.banner);
  const [dpPreview, setdpPreview] = useState(group?.avatar);
  const [loader, setloader] = useState(true);
  const [updatedCode, setupdatedCode] = useState(localStorage.getItem("groupCode"));
  const [inviteModal, setinviteModal] = useState(false);
  const [codeModal, setcodeModal] = useState(false);
  const [groupMembers, setgroupMembers] = useState([]);
  const [memberDetailModal, setmemberDetailModal] = useState(false);
  const [selectedMember, setselectedMember] = useState("");
  const [userGroup, setuserGroup] = useState("");
  const [requestModal, setrequestModal] = useState(false);

  useEffect(() => {
    setchildTitle(title);

    setuserGroup(auth?.groups?.filter((i) => i.group_id == group.id)[0]);
  }, [setchildTitle]);

  const handleImageChange = (type, event) => {
    const file = event.currentTarget.files[0];
    // formik_updateProfile.setFieldValue("profileImage", file);

    const reader = new FileReader();
    reader.onloadend = () => {
      if (type == "banner") {
        setbannerPreview(reader.result);
        formik.setFieldValue("bannerImage", file);
      }
      if (type == "dp") {
        setdpPreview(reader.result);
        formik.setFieldValue("dpImage", file);
      }
    };
    if (file) {
      reader.readAsDataURL(file);
    }
  };

  const initialValues = {
    name: group?.name || "",
    description: group?.description || "",
    bannerImage: group?.banner || "",
    dpImage: group?.avatar || "",
    status: group?.status,
  };
  const formik = useFormik({
    initialValues,
    validationSchema: createGroup,
    onSubmit: async (values) => {
      setloader(true);
      let url = api_url + "/groups/update/" + group?.id;

      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("description", values.description);
      {
        typeof values.bannerImage != "string" && formData.append("banner", values.bannerImage);
      }
      {
        typeof values.dpImage != "string" && formData.append("avatar", values.dpImage);
      }
      formData.append("status", values.status);
      formData.append("organization_id", auth?.organization?.id);
      formData.append("created_by", auth?.user?.id);

      try {
        const response = await axios.post(url, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${auth.token}`,
          },
        });

        if (response.data.success) {
          toastify("Group updated successfully", "bg-success");
          localStorage.setItem("group", JSON.stringify(response.data?.data));
          setgroup(JSON.stringify(response.data?.data));
          // formik.resetForm();
        }
      } catch (error) {
        toastify("Something went wrong.", "bg-danger");
      }
      setloader(false);
    },
  });

  const resetCode = async () => {
    setloader(true);
    let url = api_url + `/groups/${group.id}/reset-code`;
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
      console.log(response.data);
      if (response.data.success) {
        toastify("Group code has been reset successfully", "bg-success");
        setupdatedCode(response.data?.data?.code);
        localStorage.setItem("groupCode", response.data?.data?.code);
      }
    } catch (error) {}
    setloader(false);
  };

  const fetchGroupMembers = async (id) => {
    setloader(true);
    const response = await getGroupMembers(id, auth.token);

    if (response.success) {
      setgroupMembers(response.data);
    }
    setloader(false);
  };

  useEffect(() => {
    fetchGroupMembers(group?.id);
    return () => {
      window.removeEventListener("beforeunload", localStorage.removeItem("groupCode"));
    };
  }, []);

  const makeAdmin = async () => {
    setloader(true);
    let url = api_url + `/groups/members/make-admin`;

    try {
      const response = await axios.post(
        url,
        {
          group_id: group.id,
          user_id: selectedMember?.user?.id,
        },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      const res = response.data;
      if (res.success) {
        const updateMembersData = groupMembers.map((member) => {
          if (member?.user_id == selectedMember?.user?.id) {
            return {
              ...member,
              is_admin: 1,
            };
          }
          return member;
        });
        setgroupMembers(updateMembersData);
        setselectedMember({ ...selectedMember, is_admin: 1 });
      }
    } catch (error) {}
    setloader(false);
  };

  const removeAdmin = async () => {
    setloader(true);
    let url = api_url + `/groups/members/remove-admin`;

    try {
      const response = await axios.post(
        url,
        {
          group_id: group.id,
          user_id: selectedMember?.user?.id,
        },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      const res = response.data;
      if (res.success) {
        const updateMembersData = groupMembers.map((member) => {
          if (member?.user_id == selectedMember?.user?.id) {
            return {
              ...member,
              is_admin: 0,
            };
          }
          return member;
        });
        setgroupMembers(updateMembersData);
        setselectedMember({ ...selectedMember, is_admin: 0 });
      }
    } catch (error) {}
    setloader(false);
  };

  const removeMember = async () => {
    setloader(true);
    let url = api_url + `/groups/remove/members`;

    try {
      const response = await axios.post(
        url,
        {
          group_id: group.id,
          user_id: selectedMember?.user?.id,
        },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      const res = response.data;
      if (res.success) {
        window.location.reload();
      }
    } catch (error) {}
    setloader(false);
  };

  return (
    <div>
      {loader && <Loader />}
      <form onSubmit={formik.handleSubmit}>
        <div className="wrap">
          <label htmlFor="bannerImage" uploadtext={"Upload Banner Image"} className="image-wrap border-radius-10 w-100 overflow-hidden border border-c-primary shadow mb-3 uploadImage" style={{ height: "250px" }}>
            <img src={bannerPreview} className="img-fluid w-100 h-100 object-fit-cover" alt="" />
            <input
              type="file"
              accept=".jpg,.jpeg,.png"
              hidden
              name="bannerImage"
              id="bannerImage"
              onChange={(event) => {
                handleImageChange("banner", event);
              }}
            />
          </label>
        </div>
        <div className="row">
          <div className="col-md-7">
            <div className="row">
              <div className="col-md-2 p-3">
                <label htmlFor="dpImage" uploadtext="Upload Avatar" className="image-wrap w-100 aspect-ratio-1 border-radius-10 overflow-hidden border border-c-primary shadow mb-3 uploadImage">
                  <img src={dpPreview} className="img-fluid w-100 h-100 object-fit-cover" alt="" />
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    hidden
                    name="dpImage"
                    id="dpImage"
                    onChange={(event) => {
                      handleImageChange("dp", event);
                    }}
                  />
                </label>
              </div>
              <div className="col-md-10">
                <div className="mb-3">
                  <label>Group Name:</label>
                  <input className="form-control" type="text" name="name" value={formik.values.name} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                  <FieldError field={"name"} formik={formik} />
                </div>
                <div className="mb-3">
                  <label>Description:</label>
                  <textarea name="description" className="form-control" rows={5} value={formik.values.description} onChange={formik.handleChange}></textarea>
                </div>
                {auth?.permissions?.edit_group && (
                  <>
                    <div className="mb-3 d-flex align-items-center gap-2">
                      Status: <Toggle field={"status"} formik={formik} />
                    </div>
                    <div className="text-end">
                      <input type="submit" className="btn btn-c-primary" value={"Update"} />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="card text-center p-4 shadow">
              <h2 className="">{updatedCode || group.code || ""}</h2>
              <div className="d-flex align-items-end justify-content-between">
                {auth?.permissions?.reset_group_code && (
                  <button type="button" className="btn btn-c-accent2 btn-sm" onClick={resetCode}>
                    Reset Code
                  </button>
                )}
                <div className="d-flex gap-2 justify-content-center mt-2">
                  {auth?.permissions?.generate_group_invite_link && (
                    <button
                      type="button"
                      className="btn btn-c-accent btn-sm"
                      onClick={() => {
                        setinviteModal(true);
                      }}
                    >
                      Send Invite Link
                    </button>
                  )}
                  {auth?.permissions?.generate_group_invite_code && (
                    <button
                      type="button"
                      className="btn btn-c-accent btn-sm"
                      onClick={() => {
                        setcodeModal(true);
                      }}
                    >
                      Send Code
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="card p-4 shadow my-3">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="m-0">Members</h5>
                {groupMembers.filter((i) => i.status == 0 || i.status == 2).length > 0 && (
                  <button
                    type="button"
                    className="btn btn-sm btn-c-primary"
                    onClick={() => {
                      setrequestModal(true);
                    }}
                  >
                    Requests <span className="px-2 rounded fw-bold bg-white text-c-primary">{groupMembers.filter((i) => i.status == 0 || i.status == 2).length}</span>
                  </button>
                )}
              </div>
              <hr />
              <div className="row">
                {groupMembers &&
                  groupMembers
                    .filter((i) => i.status == 1)
                    .map((member, index) => {
                      return (
                        <div className="col-2 p-1" key={index}>
                          <img
                            src={member?.user?.image || "/assets/media/avatar.webp"}
                            onClick={() => {
                              setmemberDetailModal(true);
                              setselectedMember(member);
                            }}
                            className="img-fluid w-100 aspect-ratio-1 rounded-circle cursor-pointer shadow border border-c-primary hover-scale"
                            alt="member image"
                          />
                        </div>
                      );
                    })}
              </div>
            </div>
          </div>
        </div>
      </form>
      <Modal
        open={memberDetailModal}
        onClose={() => {
          setmemberDetailModal(false);
        }}
        center
        classNames={{ overlay: "", modal: "col-md-4 border-radius-10" }}
      >
        <div className="card border-0">
          <div className="d-flex align-items-center gap-3">
            <div className="img-wrap w-150px border-radius-10 overflow-hidden">
              <img src={selectedMember?.user?.image || "/assets/media/avatar.webp"} alt="avatar" className="img-fluid w-100 h-100 object-fit-cover" />
            </div>
            <div className="wrap w-100">
              <h4 className="fw-bold">{selectedMember?.user?.name}</h4>
              <p className="fs-12 mb-1">Email: {selectedMember?.user?.email}</p>
              <p className="fs-12 m-0">Phone: {selectedMember?.user?.phone}</p>
              <div className="d-flex justify-content-end gap-1 mt-4">
                {auth?.permissions?.remove_member_from_group && (
                  <>
                    {(userGroup?.is_admin && auth.user?.is_admin) || userGroup?.user_id != selectedMember?.user_id ? (
                      <button className={`btn btn-danger btn-sm fs-12`} disabled={loader && true} onClick={removeMember}>
                        Remove Member
                      </button>
                    ) : (
                      ""
                    )}
                  </>
                )}
                {selectedMember?.is_admin ? (
                  <>
                    {auth?.permissions?.remove_group_member_admin && (
                      <button className={`btn btn-c-primary btn-sm fs-12`} disabled={loader && true} onClick={removeAdmin}>
                        Remove Admin
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    {auth?.permissions?.make_group_member_admin && (
                      <button className={`btn btn-c-accent2 btn-sm fs-12`} disabled={loader && true} onClick={makeAdmin}>
                        Make Admin
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Modal>
      <Modal
        open={requestModal}
        onClose={() => {
          setrequestModal(false);
        }}
        center
        classNames={{ overlay: "", modal: "border-radius-10 w-100" }}
      >
        <div className="py-5">
          <MembersApproval group_id={group.id} />
        </div>
      </Modal>
      <ToastContainer />
      {inviteModal && <SendInvite auth={auth} isOpen={inviteModal} setisOpen={setinviteModal} group={group} />}
      {codeModal && <SendCode auth={auth} isOpen={codeModal} setisOpen={setcodeModal} group={group} />}
    </div>
  );
};

export default EditGroup;
