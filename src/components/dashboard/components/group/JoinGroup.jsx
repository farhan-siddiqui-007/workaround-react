import React, { useState } from "react";
import { api_url } from "../../../../Data";
import axios from "axios";
import { useFormik } from "formik";
import { toastify } from "../../../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import Submit_Button from "../../../partials/Submit_Button";

const JoinGroup = ({ auth }) => {
  const [error, seterror] = useState("");

  const initialValues = {
    code: "",
  };
  const formik = useFormik({
    initialValues,
    onSubmit: async (value) => {
      seterror("");
      let url = api_url + "/groups/join/request";

      try {
        const response = await axios.post(
          url,
          { group_code: value.code, organization_id: auth.organization.id, user_id: auth.user.id },
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Bearer ${auth.token}`,
            },
          }
        );
        console.log(response);
        if (response.data.success) {
          toastify(response.data.message, "bg-success", () => {
            window.location.reload();
          });
        }
      } catch (error) {
        formik.resetForm();
        const errorData = error.response.data;
        if (error.status == 409) {
          seterror(errorData.message);
          return;
        }

        if (errorData.success == false) {
          seterror("Invalid Code");
        }
      }
    },
  });
  return (
    <div>
      <div className="card p-5 border-0 text-center">
        <h5>Enter Group Code</h5>
        <form onSubmit={formik.handleSubmit}>
          <input type="text" name="code" value={formik.values.code} onChange={formik.handleChange} className="form-control fs-1 mb-2 text-center" placeholder="XXXXXXX" />
          {error && <p className="text-danger">{error}</p>}
          <Submit_Button text={"Join Group"} classes={"btn btn-c-primary"} />
        </form>
      </div>
      <ToastContainer />
    </div>
  );
};

export default JoinGroup;
