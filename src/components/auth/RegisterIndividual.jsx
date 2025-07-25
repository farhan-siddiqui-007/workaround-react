import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import { registerIndividualForm } from "../../schemas/Validation";
import { api_url } from "../../Data";
import axios from "axios";
import FieldError from "../partials/FieldError";
import SideLayout from "./SideLayout";
import Submit_Button from "../partials/Submit_Button";
import { useSearchParams } from "react-router-dom";

const RegisterIndividual = () => {
  const [searchParams] = useSearchParams();
  const getParam = searchParams.get("query");
  const query = getParam ? JSON.parse(atob(getParam)) : "";
  const [successMessage, setsuccessMessage] = useState(false);
  const groupCode = query?.group_code;

  const initialValues = {
    firstName: "",
    lastName: "",
    email: query ? query?.email : "",
    phoneNumber: "",
    password: "",
    c_password: "",
  };
  const formik = useFormik({
    initialValues,
    validationSchema: registerIndividualForm,
    validateOnChange: true,
    onSubmit: async (values) => {
      let data = {
        name: values.firstName + " " + values.lastName,
        email: query ? query.email : values.email,
        password: values.password,
        password_confirmation: values.c_password,
        phone: values.phoneNumber,
        ...(groupCode && { group_code: groupCode }),
      };

      let url = api_url + "/register";
      try {
        const response = await axios.post(url, data, {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        });
        if (response.data.success) {
          setsuccessMessage(true);
        }
      } catch (error) {
        if (error.response?.data?.errors?.email[0]) {
          formik.errors.email = error.response?.data?.errors?.email[0];
        }
      }
    },
  });

  return (
    <div>
      <SideLayout>
        <div className="wrap h-100 align-content-center">
          {!successMessage ? (
            <form onSubmit={formik.handleSubmit}>
              <div className="step2">
                <div className="row">
                  <div className="col-md-12">
                    <h4 className="text-c-primary col-md-10 text-capitalize fw-bold">Signup</h4>
                    <hr />
                    <div className="row">
                      <div className="mb-3 col-md-6 ps-0">
                        <label>First Name:</label>
                        <input className="form-control" type="text" name="firstName" value={formik.values.firstName} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"firstName"} formik={formik} />
                      </div>

                      <div className="mb-3 col-md-6 ps-0">
                        <label>Last Name:</label>
                        <input className="form-control" type="text" name="lastName" value={formik.values.lastName} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"lastName"} formik={formik} />
                      </div>

                      <div className="mb-3 col-md-6 ps-0">
                        <label>Email:</label>
                        <input className="form-control" type="email" name="email" value={formik.values.email} onChange={formik.handleChange} disabled={query ? true : false} onBlur={formik.handleBlur} />
                        <FieldError field={"email"} formik={formik} />
                      </div>

                      <div className="mb-3 col-md-6 ps-0">
                        <label>Phone Number:</label>
                        <input className="form-control" type="text" name="phoneNumber" value={formik.values.phoneNumber} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"phoneNumber"} formik={formik} />
                      </div>

                      <div className="mb-3 col-md-6 ps-0">
                        <label>Password:</label>
                        <input className="form-control" type="password" name="password" value={formik.values.password} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"password"} formik={formik} />
                      </div>

                      <div className="mb-3 col-md-6 ps-0">
                        <label>Confirm Password:</label>
                        <input className="form-control" type="password" name="c_password" value={formik.values.c_password} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"c_password"} formik={formik} />
                      </div>
                    </div>
                  </div>
                </div>
                <Submit_Button classes={"btn btn-c-primary gt"} text={"Submit"} />
              </div>
            </form>
          ) : (
            <>
              <div className="text-center">
                <h5 className="px-4 text-success fw-bold">Thank you for registering!</h5>
                {groupCode ? <h5 className="px-4">Your request has been submitted and is pending admin approval.</h5> : <h5 className="px-4">As an individual account holder, please use our mobile application to continue accessing our services.</h5>}
              </div>
            </>
          )}
        </div>
      </SideLayout>
    </div>
  );
};

export default RegisterIndividual;
