import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import { registerForm } from "../../schemas/Validation";
import Select from "react-select";
import OtpInput from "react-otp-input";
import axios from "axios";
import { api_url, assets_url } from "../../Data";
import Plans from "./Plans";
import Cookies from "js-cookie";
import Loader from "../Loader";
import { useNavigate } from "react-router-dom";
import FieldError from "../partials/FieldError";
import SideLayout from "./SideLayout";
import { toastify } from "../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import Submit_Button from "../partials/Submit_Button";

const RegisterOrganization = () => {
  const [step, setstep] = useState(1);
  const [otp, setOtp] = useState("");
  const [matchOtp, setmatchOtp] = useState("");
  const [isVerified, setisVerified] = useState(false);
  const [errorText, seterrorText] = useState("");
  const [loader, setloader] = useState(false);
  const [otpScreen, setotpScreen] = useState(1);
  const [otpShow, setotpShow] = useState(false);
  const [verifyLater, setverifyLater] = useState(false);
  const [token, settoken] = useState("");
  const [verificationStatus, setverificationStatus] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    let checkSavedOtp = Cookies.get("otp");
    let checkVerification = Cookies.get("verified");

    // if (checkSavedOtp) {
    //   checkSavedOtp = JSON.parse(checkSavedOtp);
    //   formik.values.person_email = checkSavedOtp.email;
    // }

    if (checkVerification) {
      setisVerified(checkVerification);
    }
  }, []);

  const initialValues = {
    organizationName: "",
    address: "",
    city: "",
    country: "",
    state: "",
    zip: "",
    email: "",
    phoneNumber: "",
    website: "https://",
    personName: "",
    person_email: "",
    person_phoneNumber: "",
    password: "",
    c_password: "",
  };

  const formik = useFormik({
    initialValues,
    validationSchema: registerForm,
    validateOnChange: true,
    onSubmit: async (values) => {
      setloader(true);

      if (!isVerified && !verifyLater && verificationStatus != "done") {
        emailVerification(values.person_email);
        return;
      }

      let data = {
        organization_type: 1,
        organization_name: values.organizationName,
        address: values.address,
        city: values.city,
        country: values.country,
        state: values.state,
        zipcode: values.zip,
        contact_email: values.email,
        contact_phone: values.phoneNumber,
        website: values.website,
        name: values.personName,
        email: values.person_email,
        phone: values.person_phoneNumber,
        password: values.password,
        password_confirmation: values.c_password,
        email_verified: isVerified ? 1 : 0,
      };

      let url = api_url + "/organization/registration";
      try {
        const response = await axios.post(url, data, {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        });

        if (response.data.success) {
          let res = response.data;
          settoken(res.data.token);
          Cookies.set("organization", JSON.stringify(res.data.organization));
          Cookies.set("user", JSON.stringify(res.data.user));
          Cookies.set("token", res.data.token);
          navigate("/plans", { state: { token: res.data.token, user: res.data.user, organization: res.data.organization } });
        }
      } catch (error) {
        error = error.response.data;
        if (error.errors.email) {
          formik.errors.person_email = error.errors.email;
        }
      }
      setloader(false);
    },
  });

  const emailVerification = async (e) => {
    if (!formik.errors.person_email) {
      if (e) {
        let url = api_url + "/check/new/email";
        try {
          const response = await axios.post(
            url,
            {
              email: e,
            },
            {
              headers: {
                "Content-Type": "application/x-www-form-urlencoded", // Use a simple content type
              },
            }
          );
          if (response.data.success) {
            setotpShow(true);
            let data = {
              code: response.data.code,
              email: e,
              status: "verified",
            };
            Cookies.set("otp", JSON.stringify(data));
          }
        } catch (error) {
          if (error.response.data?.errors?.email[0]) {
            formik.setFieldError("person_email", error.response?.data?.errors?.email[0]);
          }
        } finally {
          // console.log("process completed");
        }
        setloader(false);
      }
    }
  };

  useEffect(() => {
    if (otp.length == 6) {
      checkOtp();
    }
  }, [otp]);

  const checkOtp = async () => {
    setloader(true);
    seterrorText("");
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
      console.log(response, 1);
      console.log(response.data.success, 2);

      if (response.data.success) {
        setisVerified(true);
        setverificationStatus("done");
        setTimeout(() => {
          formik.submitForm();
          setloader(false);
        }, 1000);
        // Cookies.set("verified", true);
        // setotpScreen("success");
        // setTimeout(() => {
        //   setisVerified(true);
        // }, 3000);
      }
    } catch (error) {
      console.log(error.response.data.errors.code[0]);
      toastify("Invalid OTP", "bg-danger");
      // seterrorText(error.response.data.errors.code[0]);
      setloader(false);
    }
  };

  return (
    <div>
      <SideLayout>
        {loader && <Loader />}
        <form onSubmit={formik.handleSubmit}>
          {step == 1 && (
            <div className="step1">
              <div className="row">
                <div className="ps-0 col-md-6">
                  <h6 className="text-c-primary ps-0 col-md-10 text-capitalize">
                    Enter <span className="fw-bold">organization</span> details
                  </h6>
                  <hr />

                  <div className="mb-3">
                    <label>Organization Name:</label>
                    <input className="form-control" type="text" name="organizationName" value={formik.values.organizationName} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                    <FieldError field={"organizationName"} formik={formik} />
                  </div>

                  <div className="mb-3">
                    <label>Address:</label>
                    <input className="form-control" type="text" name="address" value={formik.values.address} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                    <FieldError field={"address"} formik={formik} />
                  </div>
                  <div className="row">
                    <div className="ps-0 col-md-6 mb-3">
                      <label>City:</label>
                      <input className="form-control" type="text" name="city" value={formik.values.city} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                      <FieldError field={"city"} formik={formik} />
                    </div>
                    <div className="ps-0 col-md-6 mb-3">
                      <label>Country:</label>
                      <input className="form-control" type="text" name="country" value={formik.values.country} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                      <FieldError field={"country"} formik={formik} />
                    </div>
                    <div className="ps-0 col-md-6 mb-3">
                      <label>State:</label>
                      <input className="form-control" type="text" name="state" value={formik.values.state} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                      <FieldError field={"state"} formik={formik} />
                    </div>
                    <div className="ps-0 col-md-6 mb-3">
                      <label>Zip:</label>
                      <input className="form-control" type="text" name="zip" value={formik.values.zip} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                      <FieldError field={"zip"} formik={formik} />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label>Email:</label>
                    <input className="form-control" type="email" name="email" value={formik.values.email} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                    <FieldError field={"email"} formik={formik} />
                  </div>

                  <div className="mb-3">
                    <label>Phone Number:</label>
                    <input className="form-control" type="text" name="phoneNumber" value={formik.values.phoneNumber} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                    <FieldError field={"phoneNumber"} formik={formik} />
                  </div>

                  <div className="mb-3">
                    <label>Website (if applicable):</label>
                    <input className="form-control" type="text" name="website" value={formik.values.website} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                    <FieldError field={"website"} formik={formik} />
                  </div>
                  {!otpShow && (
                    <Submit_Button text={'Next'} classes={'btn btn-c-primary gt'} />
                  )}
                </div>
                <div className="ps-0 col-md-6">
                  <h6 className="text-c-primary ps-0 col-md-10 text-capitalize">
                    Enter <span className="fw-bold">Admin</span> details
                  </h6>
                  <hr />

                  <div className="mb-3">
                    <label>Person Name:</label>
                    <input className="form-control" type="text" name="personName" value={formik.values.personName} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                    <FieldError field={"personName"} formik={formik} />
                  </div>

                  <div className="mb-3">
                    <label>Email: (Primary)</label>
                    {!isVerified ? (
                      <input
                        className="form-control"
                        type="email"
                        name="person_email"
                        value={formik.values.person_email}
                        onChange={formik.handleChange}
                        onBlur={(e) => {
                          formik.handleBlur(e);
                          // emailVerification(formik.values.person_email);
                        }}
                      />
                    ) : (
                      <p className="form-control d-flex justify-content-between align-items-center">
                        <span>{formik.values.person_email}</span>
                        <span>
                          <i className="fa-solid fa-circle-check text-success"></i>
                        </span>
                      </p>
                    )}

                    <FieldError field={"person_email"} formik={formik} />
                  </div>

                  <div className="mb-3">
                    <label>Phone Number:</label>
                    <input className="form-control" type="text" name="person_phoneNumber" value={formik.values.person_phoneNumber} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                    <FieldError field={"person_phoneNumber"} formik={formik} />
                  </div>
                  <div className="mb-3">
                    <label>Password:</label>
                    <input className="form-control" type="password" name="password" value={formik.values.password} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                    <FieldError field={"password"} formik={formik} />
                  </div>

                  <div className="mb-3">
                    <label>Confirm Password:</label>
                    <input className="form-control" type="password" name="c_password" value={formik.values.c_password} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                    <FieldError field={"c_password"} formik={formik} />
                  </div>

                  {!isVerified && otpShow && (
                    <div className={`card bg-light shadow ${otpScreen == 1 ? "bg-c-gradient" : ""} text-white p-2 px-4`}>
                      {/* {loader && <Loader />} */}
                      {otpScreen == 1 && (
                        <>
                          <h3>Verify Email</h3>
                          <p className="fs-12">We've sent a One-Time Password (OTP) to your email address, {formik.values.person_email}.</p>
                          <p className="fs-12 m-0">Please enter the OTP below to proceed.</p>
                          <div className="otp-wrap my-2">
                            <OtpInput shouldAutoFocus={true} value={otp} onChange={setOtp} numInputs={6} renderSeparator={<span>-</span>} renderInput={(props) => <input {...props} />} />
                            <p className="text-danger m-0 bg-white text-center mt-3">{errorText}</p>
                            <div className="d-flex justify-content-between">
                              <button
                                className="btn text-white"
                                onClick={() => {
                                  setverifyLater(true);
                                  setotpShow(false);
                                  formik.submitForm();
                                }}
                              >
                                Verify Later
                              </button>
                              <button className="gt btn btn-c-primary" onClick={checkOtp}>
                                Verify Now
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                      {otpScreen == "success" && (
                        <>
                          <div className="text-center">
                            <img src={`${assets_url}media/check.gif`} className="img-fluid col-3 mx-auto" alt="" />
                            <h2 className="text-success">Verified</h2>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              
            </div>
          )}
        </form>

       
        <ToastContainer />
      </SideLayout>
    </div>
  );
};

export default RegisterOrganization;
