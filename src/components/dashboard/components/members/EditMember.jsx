import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import { useFormik } from "formik";
import { editMember } from "../../../../schemas/Validation";
import FieldError from "../../../partials/FieldError";
import Submit_Button from "../../../partials/Submit_Button";
import { Toggle } from "../../../partials/Toggle";
import { toastify } from "../../../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import Loader from "../../../Loader";
import Select from "react-select";

const EditMember = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const getState = useLocation().state || "";
  let memberState = getState?.member;
  const [loader, setloader] = useState(false);
  const getMemberFromLocalStorage = localStorage.getItem("member");
  const [member, setmember] = useState(getMemberFromLocalStorage ? JSON.parse(getMemberFromLocalStorage) : getState?.member);
  const [imagePreview, setImagePreview] = useState(member?.image || "/assets/media/avatar.webp");
  const [options, setoptions] = useState([]);
  const [selectedRole, setselectedRole] = useState();

  const getMemberById = async () => {
    const url = api_url + `/members/show/${memberState.id}`;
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

      if (response.data.success) {
        setmember(response.data.data);
      }
    } catch (error) {}
  };

  useEffect(() => {
    setchildTitle(title);
    getMemberById();
  }, [setchildTitle]);

  const initialValues = {
    name: member?.name || "",
    email: member?.email || "",
    phone: member?.phone || "",
    status: member?.status || "",
  };
  const formik = useFormik({
    initialValues,
    validationSchema: editMember,
    validateOnChange: true,
    onSubmit: async (values) => {
      setloader(true);
      const formData = new FormData();
      formData.append("name", values.name);
      // formData.append("email", values.email);
      formData.append("phone", values.phone);
      formData.append("status", values.status);
      formData.append("organization_id", auth.organization?.id);
      {
        values.image && formData.append("image", values.image);
      }

      let url = api_url + "/members/update/" + member?.id;
      try {
        const response = await axios.post(url, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${auth.token}`,
          },
        });
        if (response.data.success) {
          toastify("Member updated successfully", "bg-success");
          localStorage.setItem("member", JSON.stringify(response.data?.data));
          // formik.resetForm();
        }
      } catch (error) {
        toastify("Something went wrong", "bg-danger");
      }
      setloader(false);
    },
  });

  const handleImageChange = (event) => {
    const file = event.currentTarget.files[0]; // Get the selected file
    formik.setFieldValue("image", file); // Set the image file in Formik values

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result); // Update imagePreview state for preview
    };
    if (file) {
      reader.readAsDataURL(file); // Convert file to base64 URL for preview
    }
  };

  const removeMember = async (group_id, member_id) => {
    setloader(true);
    let url = api_url + `/groups/remove/members`;

    try {
      const response = await axios.post(
        url,
        {
          group_id: group_id,
          user_id: member_id,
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
        // window.location.reload();
        let updated_data = member.groups.filter((i) => i.id != group_id);
        member.groups = updated_data;
      }
    } catch (error) {}
    setloader(false);
  };

  const getRoles = async () => {
    let url = `${api_url}/roles?organization_id=${auth?.organization?.id}`;
    try {
      const response = await axios.get(url, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${auth.token}`,
        },
      });
      const res = response.data;
      setselectedRole(() => {
        const role = res.data.find((i) => i.id === memberState.role_id);
        return role ? { label: role.name, value: role.id } : "";
      });
      setoptions(
        res.data.map((i) => {
          return {
            value: i.id,
            label: i.name,
          };
        })
      );

      // setselectedRole({ value: res.data[0].id, label: res.data[0].name });

      setloader(false);
    } catch (error) {}
  };
  useEffect(() => {
    getRoles();
  }, []);

  const handleRoleChange = (selectedOpt) => {
    setselectedRole(selectedOpt);
  };

  const assignRole = async () => {
    setloader(true);
    const url = api_url + `/user/assign-role`;
    try {
      const response = await axios.post(
        url,
        { user_id: member.id, role_id: selectedRole.value },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (response.data.success) {
        toastify("Role assigned successfully", "bg-success");
      }
    } catch (error) {}
    setloader(false);
  };

  const makeAdmin = async (group_id, member_id) => {
    setloader(true);
    let url = api_url + `/groups/members/make-admin`;

    try {
      const response = await axios.post(
        url,
        {
          group_id: group_id,
          user_id: member_id,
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

  const removeAdmin = async (group_id, member_id) => {
    setloader(true);
    let url = api_url + `/groups/members/remove-admin`;

    try {
      const response = await axios.post(
        url,
        {
          group_id: group_id,
          user_id: member_id,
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
        <div className="row">
          <div className="p-5 border-radius-10 col-md-6">
            <div className="wrap card p-3 shadow border-radius-10">
              <label htmlFor="profileImage" className="image-wrap w-100px aspect-ratio-1 rounded-circle overflow-hidden border border-c-primary shadow mb-3 uploadImage">
                <img src={imagePreview} className="img-fluid w-100 h-100 object-fit-cover" alt="" />
                <input type="file" accept=".jpg,/jpeg,.png" hidden name="image" id="profileImage" onChange={handleImageChange} />
              </label>
              <div className="mb-3">
                <p className="small mb-0">Name</p>
                <input type="text" className="form-control" disabled={auth?.permissions?.edit_member ? false : true} name="name" value={formik.values.name} onChange={formik.handleChange} />
                <FieldError field="name" formik={formik} />
              </div>
              <div className="mb-3">
                <p className="small mb-0">Email</p>
                <input type="email" className="form-control" disabled name="email" value={formik.values.email} onChange={formik.handleChange} />
                <FieldError field="email" formik={formik} />
              </div>
              <div className="mb-3">
                <p className="small mb-0">Phone #</p>
                <input type="text" className="form-control" disabled={auth?.permissions?.edit_member ? false : true} name="phone" value={formik.values.phone} onChange={formik.handleChange} />
                <FieldError field="phone" formik={formik} />
              </div>

              {auth?.permissions?.edit_member && (
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div className="d-flex align-items-center gap-2">
                    Status: <Toggle field={"status"} formik={formik} />
                  </div>
                  <Submit_Button text={"Update Member"} classes={"btn btn-c-primary w-fit "} />
                </div>
              )}
            </div>
            {auth?.permissions?.edit_member && (
              <div className="wrap card p-3 shadow border-radius-10 mt-3">
                <div className="mb-3">
                  <p className="small mb-0">Select Role</p>
                  <div className="d-flex align-items-center gap-2">
                    <Select value={selectedRole} onChange={handleRoleChange} options={options} isMulti={false} placeholder={"Select Role"} className="w-100" />
                    <button
                      className="btn btn-c-accent2 w-200px"
                      type="button"
                      onClick={() => {
                        assignRole();
                      }}
                    >
                      Assign Role
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="col-md-6 py-5">
            {member?.groups?.length > 0 && (
              <>
                <h5 className="fw-bold">Group Details</h5>
                <hr />
                <ul className="list-unstyled">
                  {member?.groups.map((group, index) => {
                    return (
                      <li className="my-2 p-3 bg-light shadow border" key={index}>
                        <div className="d-flex justify-content-between align-items-center">
                          <span>{group.name}</span>
                          <div className="wrap d-flex gap-2">
                            <button
                              className="btn btn-sm btn-danger"
                              type="button"
                              onClick={() => {
                                removeMember(group?.id, member?.id);
                              }}
                            >
                              Remove
                            </button>

                            {member?.group_admin.some((i) => i.group_id == group.id) ? (
                              <button
                                className="btn btn-sm btn-c-primary w-150px"
                                type="button"
                                onClick={() => {
                                  removeAdmin(group.id, member.id);
                                }}
                              >
                                Remove Admin
                              </button>
                            ) : (
                              <button
                                className="btn btn-sm btn-c-accent w-150px"
                                type="button"
                                onClick={() => {
                                  makeAdmin(group.id, member.id);
                                }}
                              >
                                Make Admin
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default EditMember;
