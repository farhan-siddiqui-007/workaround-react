import React, { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import Loader from "../../../Loader";
import { useFormik } from "formik";
import axios from "axios";
import Cookies from "js-cookie";
import FieldError from "../../../partials/FieldError";
import { api_url } from "../../../../Data";
import { updateOrg } from "../../../../schemas/Validation";
import Submit_Button from "../../../partials/Submit_Button";
import { ToastContainer } from "react-toastify";
import { toastify } from "../../../../assets/js/custom";

const OrganizationProfile = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [loader, setloader] = useState(false);

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  let org = auth.organization;
  const initialValues = {
    organizationName: org.name,
    address: org.address,
    city: org.city,
    country: org.country,
    state: org.state,
    zip: org.zipcode,
    email: org.contact_email,
    phoneNumber: org.contact_phone,
    website: org.website,
  };

  const formik = useFormik({
    initialValues,
    validationSchema: updateOrg,
    validateOnChange: true,
    onSubmit: async (values) => {
      setloader(true);

      let data = {
        name: values.organizationName,
        address: values.address,
        city: values.city,
        country: values.country,
        state: values.state,
        zipcode: values.zip,
        contact_email: values.email,
        contact_phone: values.phoneNumber,
        website: values.website,
      };

      let url = api_url + "/organization/update/" + org.id;
      try {
        const response = await axios.post(url, data, {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        });

        if (response.data.success) {
          let res = response.data;
          Cookies.set("organization", JSON.stringify(res.data));
          toastify("Organization Updated", "bg-success");
        }
      } catch (error) {
        error = error.response.data;
        if (error.message == "Unauthenticated.") {
          toastify(error.message, "bg-danger");
        }
      }
      setloader(false);
    },
  });

  return (
    <div>
      {loader && <Loader />}
      <form onSubmit={auth?.permissions?.organization_profile_update ? formik.handleSubmit : ""}>
        <div className="step1">
          <div className="row">
            <div className="ps-0 col-md-12">
              <h6 className="text-c-primary ps-0 col-md-10 text-capitalize">
                Update <span className="fw-bold">organization</span>
              </h6>
              <hr />
              <div className="row">
                <div className="col-md-12">
                  <div className="active-plan p-3 bg-c-accent2 border-radius-10 text-white">
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="wrap">
                        <p className="m-0 fw-bold fs-6">Want to Upgrade your Plan?</p>
                        <p className="m-0 small">
                          Your current plan is <b>{auth?.organization?.plan_name}</b> valid till : <b>{auth?.organization?.expires_at}</b>
                        </p>
                      </div>
                      <Link to={"/organization/upgrade-plan"} className="btn btn-c-secondary btn-sm">
                        Checkout our Plans
                      </Link>
                    </div>
                  </div>
                  <hr />
                </div>
                <div className="col-md-7">
                  <div className="row">
                    <div className="col-md-12">
                      <div className="mb-3">
                        <label>Organization Name:</label>
                        <input className={`form-control`} disabled={auth?.permissions?.organization_profile_update ? false : true} type="text" name="organizationName" value={formik.values.organizationName} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"organizationName"} formik={formik} />
                      </div>
                    </div>
                    <div className="col-md-12">
                      <div className="mb-3">
                        <label>Email:</label>
                        <input className={`form-control`} disabled={auth?.permissions?.organization_profile_update ? false : true} type="email" name="email" value={formik.values.email} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"email"} formik={formik} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label>Phone Number:</label>
                        <input className={`form-control`} disabled={auth?.permissions?.organization_profile_update ? false : true} type="text" name="phoneNumber" value={formik.values.phoneNumber} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"phoneNumber"} formik={formik} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label>Website (if applicable):</label>
                        <input className={`form-control`} disabled={auth?.permissions?.organization_profile_update ? false : true} type="text" name="website" value={formik.values.website} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"website"} formik={formik} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-5">
                  <div className="row">
                    <div className="col-md-12">
                      <div className="mb-3">
                        <label>Address:</label>
                        <input className={`form-control`} disabled={auth?.permissions?.organization_profile_update ? false : true} type="text" name="address" value={formik.values.address} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"address"} formik={formik} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label>City:</label>
                        <input className={`form-control`} disabled={auth?.permissions?.organization_profile_update ? false : true} type="text" name="city" value={formik.values.city} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"city"} formik={formik} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label>Country:</label>
                        <input className={`form-control`} disabled={auth?.permissions?.organization_profile_update ? false : true} type="text" name="country" value={formik.values.country} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"country"} formik={formik} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label>State:</label>
                        <input className={`form-control`} disabled={auth?.permissions?.organization_profile_update ? false : true} type="text" name="state" value={formik.values.state} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"state"} formik={formik} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label>Zip:</label>
                        <input className={`form-control`} disabled={auth?.permissions?.organization_profile_update ? false : true} type="text" name="zip" value={formik.values.zip} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                        <FieldError field={"zip"} formik={formik} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-center">{auth?.permissions?.organization_profile_update && <Submit_Button text={"Update"} classes={"btn btn-c-primary"} />}</div>
            </div>
          </div>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default OrganizationProfile;
