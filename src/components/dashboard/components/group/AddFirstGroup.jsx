import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { createGroup } from "../../../../schemas/Validation";
import Cookies from "js-cookie";
import { api_url } from "../../../../Data";
import axios from "axios";
import { logout, toastify } from "../../../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import { Toggle } from "../../../partials/Toggle";
import FieldError from "../../../partials/FieldError";
import Loader from "../../../Loader";
import "../../../../assets/css/db.css";

const AddFirstGroup = () => {
  const [bannerPreview, setbannerPreview] = useState();
  const [dpPreview, setdpPreview] = useState();
  const [loader, setloader] = useState(false);
  const user = Cookies.get("user") ? JSON.parse(Cookies.get("user")) : "";
  const organization = Cookies.get("organization") ? JSON.parse(Cookies.get("organization")) : "";
  const token = Cookies.get("token") ? Cookies.get("token") : "";
  const [auth, setauth] = useState({
    user,
    organization,
    token,
  });

  // useEffect(() => {
  //   if (!token) {
  //     window.location.href = "/login";
  //   }
  // }, []);

  const navigate = useNavigate();

  const handleImageChange = (type, event) => {
    const file = event.currentTarget.files[0];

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
    name: "",
    description: "",
    bannerImage: "",
    dpImage: "",
    status: 1,
  };
  const formik = useFormik({
    initialValues,
    validationSchema: createGroup,
    onSubmit: async (values) => {
      setloader(true);
      let url = api_url + "/groups/store";

      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("description", values.description);
      formData.append("banner", values.bannerImage);
      formData.append("avatar", values.dpImage);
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
          toastify("Group created successfully", "bg-success");
          formik.resetForm();
          navigate("/groups");
        }
      } catch (error) {
        toastify("Something went wrong.", "bg-danger");
      }
      setloader(false);
    },
  });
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
                <button className="btn bg-c-gradient text-white" onClick={logout}>
                  Logout
                </button>
              </div>
            </div>
          </div>
          <div className="col-md-7 py-5 h-100 overflow-y-scroll">
            <div className="wrap h-100 align-content-center">
              <div>
                {loader && <Loader />}
                <h4 className="fw-bold">Add Group</h4>
                <hr />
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
                      <div className="mb-3 d-flex align-items-center gap-2">
                        Status: <Toggle field={"status"} formik={formik} />
                      </div>
                      <div className="text-end">
                        <input type="submit" className="btn btn-c-primary" value={"Save"} />
                      </div>
                    </div>
                  </div>
                </form>
                <ToastContainer />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddFirstGroup;
