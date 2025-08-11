import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import { registerIndividualForm } from "../../schemas/Validation";
import { api_url } from "../../Data";
import axios from "axios";
import FieldError from "../partials/FieldError";
import SideLayout from "./SideLayout";
import Submit_Button from "../partials/Submit_Button";
import { useNavigate, useSearchParams } from "react-router-dom";
import Cookies from "js-cookie";

const RegisterIndividual = () => {
  const navigate=useNavigate()
  const [searchParams] = useSearchParams();
  const getParam = searchParams.get("query");
  const query = getParam ? JSON.parse(atob(getParam)) : "";
  const [successMessage, setsuccessMessage] = useState(false);
  const [isCheckboxChecked, setIsCheckboxChecked] = useState(false);
  const [token, settoken] = useState("");
  const [user,setUser]=useState(null)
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
        console.log("respsone ---------------",response)
        if (response.data.success) {
                    let data = response.data.success;
                    settoken(data.token);
                    setUser(data?.user)
                    // Cookies.set("organization", JSON.stringify(data.organization));
                    Cookies.set("user", JSON.stringify(data.user));
                    Cookies.set("token", data.token);
                    // await getPermissions(data.token, data.permissions, setPermissions);
                    // navigate("/plans", { state: { token: data.token, user: data.user, organization: data.organization } });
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
              {/* <div className="text-center">
                <h5 className="px-4 text-success fw-bold">Thank you for registering!</h5>
                {groupCode ? <h5 className="px-4">Your request has been submitted and is pending admin approval.</h5> :
                 <h5 className="px-4">As an individual account holder, please use our mobile application to continue accessing our services.</h5>
                 }
              </div> */}
              <div className="text-center px-5 w-full ">
                {/* <h5 className="px-4 text-success fw-bold">Thank you for registering!</h5> */}
              {/* <div className="d-flex flex-row w-full items-center content-center ">
                 <input className="mr-2  leading-tight" type="checkbox"/>
                   <h5 className="px-4 -mb-4">I am registering sa an individual and will not be managing more than 5 users.</h5>
              </div> */}
             <div className="d-flex flex-column align-items-center" style={{ gap: '2rem' }}>
              <div className="d-flex flex-row align-items-center justify-content-center" style={{ gap: '1rem' }}>
                <input
                  type="checkbox"
                  id="myCheckbox"
                  checked={isCheckboxChecked}
                  onChange={(e) => setIsCheckboxChecked(e.target.checked)}
                  style={{ 
                    width: '1.5rem', 
                    height: '1.5rem', 
                    cursor: 'pointer',
                    accentColor: 'black'
                  }}
                />
                <h5 htmlFor="myCheckbox" className="text-muted text-[#484848] fs-6  cursor-pointer mb-0">
                  I am registering as an individual and will not be managing more than 5 users.
                </h5>
              </div>
              
              <button
                type="button"
                disabled={!isCheckboxChecked}
                className="btn btn-lg px-4 py-2 mt-4"
                style={{
                  background: isCheckboxChecked 
                    ? 'linear-gradient(135deg, #F9B016 0%, #E2138B 100%)' 
                    : 'linear-gradient(135deg, #F9B016 0%, #E2138B 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.2rem',
                  fontWeight: '600',
                  cursor: isCheckboxChecked ? 'pointer' : 'not-allowed',
                  opacity: isCheckboxChecked ? 1 : 0.6,
                  transition: 'all 0.3s ease',
                  // boxShadow: isCheckboxChecked ? '0 4px 15px rgba(0,0,0,0.2)' : 'none',
                  width:'50%',
                  maxWidth:400
                }}
                onMouseEnter={(e) => {
                  if (isCheckboxChecked) {
                    e.target.style.transform = 'scale(1.05)';
                    e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isCheckboxChecked) {
                    e.target.style.transform = 'scale(1)';
                    e.target.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
                  }
                }}
                onClick={() => {
                  if (isCheckboxChecked) {
                    // Handle button click action here
                    navigate("/IndivisualPlans", { state: { token: token, user: user,  } });

                  }
                }}
              >
                Next
              </button>
            </div>


              </div>
            </>
          )}
        </div>
      </SideLayout>
    </div>
  );
};

export default RegisterIndividual;
