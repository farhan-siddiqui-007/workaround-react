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

const EditMember = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const getState = useLocation().state || "";
  let member = getState?.member;
  const [imagePreview, setImagePreview] = useState(member?.image || "/assets/media/avatar.webp");
  const [loader, setloader] = useState(false);

  const navigate = useNavigate();
  useEffect(() => {
    setchildTitle(title);
    console.log(member);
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
          formik.resetForm();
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

  return (
    <div>
      {loader && <Loader />}
      <form onSubmit={formik.handleSubmit}>
        <div className="p-5 border-radius-10 col-md-8">
          <label htmlFor="profileImage" className="image-wrap w-100px aspect-ratio-1 rounded-circle overflow-hidden border border-c-primary shadow mb-3 uploadImage">
            <img src={imagePreview} className="img-fluid w-100 h-100 object-fit-cover" alt="" />
            <input type="file" accept=".jpg,/jpeg,.png" hidden name="image" id="profileImage" onChange={handleImageChange} />
          </label>
          <div className="mb-3">
            <p className="small mb-0">Name</p>
            <input type="text" className="form-control" name="name" value={formik.values.name} onChange={formik.handleChange} />
            <FieldError field="name" formik={formik} />
          </div>
          <div className="mb-3">
            <p className="small mb-0">Email</p>
            <input type="email" className="form-control" disabled name="email" value={formik.values.email} onChange={formik.handleChange} />
            <FieldError field="email" formik={formik} />
          </div>
          <div className="mb-3">
            <p className="small mb-0">Phone #</p>
            <input type="text" className="form-control" name="phone" value={formik.values.phone} onChange={formik.handleChange} />
            <FieldError field="phone" formik={formik} />
          </div>
          <div className="mb-3 d-flex align-items-center gap-2">
            Status: <Toggle field={"status"} formik={formik} />
          </div>

          <Submit_Button text={"Update Member"} classes={"btn btn-c-primary w-fit"} />
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default EditMember;
