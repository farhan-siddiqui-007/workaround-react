import React, { useState } from "react";
import { useFormik } from "formik";
import { ForgotPassword2Form, ForgotPasswordForm } from "../../schemas/Validation";
import { api_url } from "../../Data";
import axios from "axios";
import FieldError from "../partials/FieldError";
import OTPInput from "react-otp-input";
import SideLayout from "./SideLayout";
import Submit_Button from "../partials/Submit_Button";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Loader from "../Loader";

const ForgotPassword = ({ currentEmail }) => {
  const [otp, setotp] = useState("");
  const [step, setstep] = useState(1);
  const [errorMessage, seterrorMessage] = useState("");
  const [otpMessage, setotpMessage] = useState("");
  const [message, setmessage] = useState("");
  const [loader, setloader] = useState(false)
  const navigate = useNavigate()
  const initialValues = {
    email: currentEmail,
  };

  const formik2Initial = {
    otp: "",
    password: "",
    c_password: "",
  };

  const formik = useFormik({
    initialValues,
    validationSchema: ForgotPasswordForm,
    validateOnChange: true,
    onSubmit: async (values) => {
      setloader(true);
      seterrorMessage("");
      let url = api_url + "/password/email";
      try {
        const response = await axios.post(
          url,
          { email: values.email },
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
          }
        );
        if (response.data.success) {
          setotpMessage(response.data.message);
          setstep(2);
        }
      } catch (error) {
        console.log(error.response.data.errors.email);
        seterrorMessage(error.response.data.errors.email);
      }
      setloader(false);
    },
  });

  const formik2 = useFormik({
    initialValues: formik2Initial,
    validationSchema: ForgotPassword2Form,
    validateOnChange: true,
    onSubmit: async (value2) => {
      setloader(true);
      let url = api_url + "/password/code/check";
      try {
        const response = await axios.post(
          url,
          { code: otp, password: value2.password, password_confirmation: value2.c_password },
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
          }
        );
        console.log("test " + response.data.success);
        if (response.data.success) {
          formik2.resetForm();
          setotp("");
          // setmessage("Your password has been reset successfully.");
          toast("Your password has been reset successfully!", {
            position: "bottom-right",
            autoClose: 3000,
            theme: "dark",
            className: "bg-c-gradient",
            onClose:()=>{
              navigate('/login')
            }
          });
        }
      } catch (error) {
        if (error.response.data?.errors?.code[0]?.includes("code")) {
          toast("Invalid OTP, Please try again.", {
            position: "bottom-right",
            autoClose: 3000,
            theme: "dark",
            className: "bg-danger"
          });
          setotp('')
        }
        console.log("error " + error.response.data.errors);
      }
      setloader(false);
    },
  });
  return (
    <div>
      {loader && <Loader/>}
      <SideLayout>
        <div className="wrap w-100 h-100 align-content-center">
          {step == 1 && (
            <form onSubmit={formik.handleSubmit}>
              <div className="step1">
                <div className="row">
                  <div className="col-md-12 ps-0">
                    <h4 className="text-c-primary col-md-10 text-capitalize fw-bold">Forgot Password</h4>
                    <hr />
                    <div className="row">
                      <div className="mb-3 ps-0 col-md-12">
                        <label>Email:</label>
                        <input className="form-control" type="email" name="email" value={formik.values.email} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"email"} formik={formik} />
                        {errorMessage && <p className="text-danger fs-12">{errorMessage}</p>}
                      </div>
                    </div>
                  </div>
                </div>
                <Submit_Button text="Submit" classes="btn btn-c-primary gt" />
              </div>
            </form>
          )}
          {step == 2 && (
            <form onSubmit={formik2.handleSubmit}>
              <div className="step1">
                <div className="row">
                  <div className="col-md-12 ps-0">
                    <h4 className="text-c-primary col-md-10 text-capitalize fw-bold">Change Password</h4>
                    <p className="text-success">{otpMessage}</p>
                    <hr />
                    <div className="row">
                      <div className="mb-3 ps-0 col-md-12">
                        <label>Enter OTP:</label>
                        <div className="otp-wrap col-5">
                          <OTPInput shouldAutoFocus={true} value={otp} onChange={setotp} numInputs={6} renderSeparator={<span>-</span>} renderInput={(props) => <input {...props} />} />
                        </div>
                      </div>
                      <div className="mb-3 ps-0 col-md-12">
                        <label>Password:</label>
                        <input className="form-control" type="password" name="password" value={formik2.values.password} onChange={formik2.handleChange} onBlur={formik2.handleBlur} />
                        <FieldError field="password" formik={formik2} />
                      </div>
                      <div className="mb-3 ps-0 col-md-12">
                        <label>Confirm Password:</label>
                        <input className="form-control" type="password" name="c_password" value={formik2.values.c_password} onChange={formik2.handleChange} onBlur={formik2.handleBlur} />
                        <FieldError field={"c_password"} formik={formik2} />
                      </div>
                    </div>
                  </div>
                </div>
                {errorMessage && <p className="alert alert-danger text-center">{errorMessage}</p>}
                {message ? <p className="alert-success alert text-center">{message}</p> : <Submit_Button text="Update Password" classes="btn btn-c-primary gt" />}
              </div>
              <ToastContainer />
            </form>
          )}
        </div>
      </SideLayout>
    </div>
  );
};

export default ForgotPassword;
