import { useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import { changePassword, userProfile } from "../../../../schemas/Validation";
import FieldError from "../../../partials/FieldError";
import { ToastContainer, toast } from "react-toastify";
import Cookies from "js-cookie";
import Submit_Button from "../../../partials/Submit_Button";
import Loader from "../../../Loader";
import OTPInput from "react-otp-input";
import "react-responsive-modal/styles.css";
import { Modal } from "react-responsive-modal";

const Profile = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  let user = auth?.user;
  const isIndividual = Boolean(user?.is_individual);
  const [imagePreview, setImagePreview] = useState(user.image ? user.image : "/assets/media/avatar.webp");
  const [loader, setloader] = useState(false);
  const [otp, setotp] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  const updateProfileInitialValues = {
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    profileImage: user.image || "",
  };
  const formik_updateProfile = useFormik({
    initialValues: updateProfileInitialValues,
    validationSchema: userProfile,
    onSubmit: async (values) => {
      setloader(true);
      let url = api_url + "/updateProfile";
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("email", user.email);
      formData.append("phone", values.phone);
      formData.append("image", values.profileImage);

      try {
        const response = await axios.post(url, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${auth.token}`,
          },
        });
        console.log(response.data.success);
        if (response.data.success) {
          Cookies.set("user", JSON.stringify(response.data.success.user));
          toast("Profile updated successfully!", {
            position: "bottom-right",
            autoClose: 3000,
            theme: "dark",
            className: "bg-c-gradient",
          });
        }
      } catch (error) {
        console.log(error);
      }
      setloader(false);
    },
  });
  const changePasswordInitialValues = {
    // currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  };
  const formik_changePassword = useFormik({
    initialValues: changePasswordInitialValues,
    validationSchema: changePassword,
    onSubmit: async (values) => {
      setloader(true);
      let url = api_url + "/profile/password/update";
      try {
        const response = await axios.post(
          url,
          {
            password: values.newPassword,
            password_confirmation: values.confirmPassword,
          },
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Bearer ${auth.token}`,
            },
          }
        );
      } catch (error) {
        toast("Something went wrong!", {
          position: "bottom-right",
          autoClose: 3000,
          theme: "dark",
          className: "bg-danger",
        });
      }
      setloader(false);
    },
  });

  const emailVerification = async () => {
    setloader(true);
    let url = api_url + "/check/new/email";
    try {
      const response = await axios.post(
        url,
        { email: formik_updateProfile.values.email, exist: 1, id: user.id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (response.data.success) {
        toast("OTP sent to your email, Please check and verify your account", {
          position: "bottom-right",
          autoClose: 3000,
          theme: "dark",
          className: "bg-c-gradient",
        });
        setOpen(true);
      }
    } catch (error) {}
    setloader(false);
  };

  const checkOtp = async () => {
    setloader(true);
    let url = api_url + "/email/code/check";
    try {
      const response = await axios.post(
        url,
        { code: otp },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );
      if (response.data.success) {
        user.email_verified_at = true;
        setOpen(false);
        // setotpScreen("success");
        // Cookies.set(response.data.user)
      }
      setloader(false);
    } catch (error) {
      toast(error.message, {
        position: "bottom-right",
        autoClose: 3000,
        theme: "dark",
        className: "bg-danger",
      });
      setloader(false);
    }
  };

  const handleImageChange = (event) => {
    const file = event.currentTarget.files[0]; // Get the selected file
    formik_updateProfile.setFieldValue("profileImage", file); // Set the image file in Formik values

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
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        center
        classNames={{ overlay: "", modal: "col-md-3 border-radius-10" }}
      >
        <div className="card p-3 border-0">
          <h3>Verify Email</h3>
          <p className="fs-12 m-0">We've sent a One-Time Password (OTP) to your email address.</p>
          <p className="fs-12">Please enter the OTP below to proceed.</p>
          <div className="otp-wrap my-3">
            <OTPInput shouldAutoFocus={true} value={otp} onChange={setotp} numInputs={6} renderSeparator={<span>-</span>} renderInput={(props) => <input {...props} />} />
            <button className="gt btn btn-c-primary mt-3" onClick={checkOtp}>
              Verify Now
            </button>
          </div>
        </div>
      </Modal>
      {loader && <Loader />}
      <div className="row">
        <div className="col-md-8">
          <form onSubmit={formik_updateProfile.handleSubmit}>
            <div className="card p-5 border-radius-10">
              <h5 className="fw-bold">Profile Information</h5>
              <hr />
              <label htmlFor="profileImage" className="image-wrap w-100px aspect-ratio-1 rounded-circle overflow-hidden border border-c-primary shadow mb-3 uploadImage">
                <img src={imagePreview} className="img-fluid w-100 h-100 object-fit-cover" alt="" />
                <input type="file" hidden name="profileImage" id="profileImage" onChange={handleImageChange} />
              </label>
              <div className="mb-3">
                <p className="small mb-0">Name</p>
                <input type="text" className="form-control" name="name" value={formik_updateProfile.values.name} onChange={formik_updateProfile.handleChange} />
                <FieldError field="name" formik={formik_updateProfile} />
              </div>
              <div className="mb-3">
                <p className="small mb-0">Email</p>
                <div className="d-flex gap-2">
                  {/* <input type="email" className="form-control" name="email" value={formik_updateProfile.values.email} onChange={formik_updateProfile.handleChange} /> */}
                  <p className="form-control m-0">{user.email}</p>
                  {user.email_verified_at ? (
                    <>
                      <p className="btn btn-success d-flex align-items-center gap-2 cursor-unset">
                        <i className="fa-solid fa-check"></i> Verified
                      </p>
                    </>
                  ) : (
                    isIndividual ?
                    <button className="btn bg-c-gradient1 text-white border-0 py-2 px-4 rounded" type="button" onClick={emailVerification}>
                      Verify
                    </button>
                    :
                    <button className="btn btn-c-accent2" type="button" onClick={emailVerification}>
                      Verify
                    </button>
                  )}
                </div>
                <FieldError field="email" formik={formik_updateProfile} />
              </div>
              <div className="mb-3">
                <p className="small mb-0">Phone #</p>
                <input type="text" className="form-control" name="phone" value={formik_updateProfile.values.phone} onChange={formik_updateProfile.handleChange} />
                <FieldError field="phone" formik={formik_updateProfile} />
              </div>

           { isIndividual ? <Submit_Button text={"Update"} classes={"btn bg-c-gradient1 text-white border-0 py-2 px-4 rounded w-fit"} /> :
            <Submit_Button text={"Update"} classes={"btn btn-c-primary w-fit"} />}
            </div>
          </form>
        </div>
        <div className="col-md-4">
          <div className="card p-5 border-radius-10">
            <h5 className="fw-bold">Change Password</h5>
            <hr />

            <form onSubmit={formik_changePassword.handleSubmit}>
              {/* <div className="mb-3">
                <p className="small mb-0">Current Password</p>
                <input type="password" className="form-control" name="currentPassword" value={formik_changePassword.values.currentPassword} onChange={formik_changePassword.handleChange} />
                <FieldError field={'currentPassword'} formik={formik_changePassword} />
              </div> */}
              <div className="mb-3">
                <p className="small mb-0">Password</p>
                <input type="password" className="form-control" name="newPassword" value={formik_changePassword.values.newPassword} onChange={formik_changePassword.handleChange} />
                <FieldError field={"newPassword"} formik={formik_changePassword} />
              </div>
              <div className="mb-3">
                <p className="small mb-0">Confirm Password</p>
                <input type="password" className="form-control" name="confirmPassword" value={formik_changePassword.values.confirmPassword} onChange={formik_changePassword.handleChange} />
                <FieldError field={"confirmPassword"} formik={formik_changePassword} />
              </div>

             {isIndividual ? <Submit_Button text={"Update Password"} classes={"btn bg-c-gradient1 text-white border-0 py-2 px-4 rounded w-fit"} /> :
             <Submit_Button text={"Update Password"} classes={"btn btn-c-primary w-fit"} />}
            </form>
            <div>
              {/* <button onClick={notify}>Notify!</button> */}
              <ToastContainer />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
