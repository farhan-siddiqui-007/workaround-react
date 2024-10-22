import React, { useEffect, useState } from "react";
import RegisterOrganization from "./RegisterOrganization";
import { useFormik } from "formik";
import { loginForm } from "../../schemas/Validation";
import axios from "axios";
import { api_url } from "../../Data";
import RegisterIndividual from "./RegisterIndividual";
import Cookies from "js-cookie";
import { Link, useNavigate } from "react-router-dom";
import ForgotPassword from "./ForgotPassword";
import FieldError from "../partials/FieldError";
import Submit_Button from "../partials/Submit_Button";
import Loader from "../Loader";
import { toastify } from "../../assets/js/custom";
import { ToastContainer } from "react-toastify";

const Login = () => {
  const [errorMessage, seterrorMessage] = useState("");
  const [loader, setloader] = useState(false);
  const navigate = useNavigate();

  const loginInitialValues = {
    email: "sameer.siddiqui@ossols.com", //"asdxxsadd@mail.com",
    password: "Pa$$w0rd!", //"123",
  };

  const formik = useFormik({
    initialValues: loginInitialValues,
    validationSchema: loginForm,
    onSubmit: async (values) => {
      setloader(true);
      let url = api_url + "/login";
      seterrorMessage("");
      try {
        const response = await axios.post(
          url,
          {
            email: values.email,
            password: values.password,
            is_web: 1,
          },
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded", // Use a simple content type
            },
          }
        );
        if (response.data.success) {
          // Cookies.set("auth", JSON.stringify(response.data.success));
          Cookies.set("user", JSON.stringify(response.data.success.user));
          Cookies.set("token", response.data.success.token);
          Cookies.set("organization", JSON.stringify(response.data.success.organization));

          navigate("/");
        }
      } catch (error) {
        if (error?.code == "ERR_NETWORK") {
          toastify("Internet Connection Error", "bg-danger");
          setloader(false);
        }

        if (error?.response) {
          if (error.response.data?.errors[0]?.includes("individual")) {
            seterrorMessage(error.response.data.errors);
          } else {
            seterrorMessage("Invalid email or password");
          }
        } else {
          seterrorMessage("An error occurred. Please try again.");
        }
      } finally {
        // setLoading(false);
      }
      formik.resetForm();
      setloader(false);
    },
  });

  return (
    <div className="side-layout">
      {loader && <Loader />}
      <div className="row m-0 h-100">
        <div className={`col-md-12 p-0 side-image h-100 bg-c-body p-5 d-flex align-items-center justify-content-center`} style={{ transition: ".3s" }}>
          <div className="wrap">
            <div className={`logo-wrap mx-auto`}>
              <img src="/assets/media/logo.png" className="img-fluid" alt="" />
            </div>

            <div className="col-md-8 mx-auto">
              <div className="wrap p-2 bg-c-gradient1_ border-radius-15 my-5">
                <h4 className="text-center text-white text-uppercase text-c-accent fw-bold">Organization Login</h4>
                <div className="wrap border-radius-15 p-4">
                  <div className="login-wrap text-white">
                    <form onSubmit={formik.handleSubmit}>
                      <div className="input-wrap mb-3">
                        <label htmlFor="" className="">
                          Email
                        </label>
                        <input type="email" name="email" value={formik.values.email} onChange={formik.handleChange} className="form-control bg-transparent gradient-border text-white" />
                        <FieldError field={"email"} formik={formik} />
                      </div>
                      <div className="input-wrap mb-3">
                        <div className="d-flex justify-content-between">
                          <label htmlFor="" className="">
                            Password
                          </label>
                          <Link className="small cursor-pointer" to={"/forgot-password"}>
                            Forgot Password?
                          </Link>
                        </div>
                        <input type="password" name="password" value={formik.values.password} onChange={formik.handleChange} className="form-control bg-transparent gradient-border text-white" />
                        <FieldError field={"password"} formik={formik} />
                      </div>
                      <div className="text-center">
                        {errorMessage && <p className="fs-12 fw-bold bg-black text-white py-1">{errorMessage}</p>}
                        <Submit_Button text={"Login"} />
                      </div>
                    </form>
                  </div>
                </div>
              </div>
              <div className="row">
                <div className="col-12 text-center">
                  <p className="text-white fs-12">Don't have an account?</p>
                </div>
                <div className="col-md-12 mb-3 text-center">
                  <Link className="button-gradient-border w-75 btn fs-12" to={"/register/individual"}>
                    Register as an Individual
                  </Link>
                </div>
                <div className="col-md-12 mb-3 text-center">
                  <Link className="button-gradient-border w-75 btn fs-12" to={"/register/organization"}>
                    Register as an Organization
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default Login;
