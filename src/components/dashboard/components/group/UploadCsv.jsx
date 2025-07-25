import { useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { createGroup } from "../../../../schemas/Validation";
import { api_url } from "../../../../Data";
import axios from "axios";
import { toastify } from "../../../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import Loader from "../../../Loader";
import DownloadTemplate from "../../partials/DownloadTemplate";
import api from "js-cookie";

const UploadCsv = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [csvData, setcsvData] = useState([]);
  const [loader, setloader] = useState(true);

  const getPendingData = async () => {
    const url = api_url + `/import/markers/show`;
    try {
      const response = await axios.post(
        url,
        { organization_id: auth.organization.id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      const res = response.data;
      if (res.success) {
        setcsvData(res.data);
      }
    } catch (error) {}
    setloader(false);
  };
  useEffect(() => {
    setchildTitle(title);
    getPendingData();
  }, [setchildTitle]);

  const handleImageChange = (event) => {
    const file = event.currentTarget.files[0];
    // formik_updateProfile.setFieldValue("profileImage", file);
    formik.setFieldValue("csv", file);
    formik.submitForm();
  };

  const initialValues = {
    csv: "",
  };
  const formik = useFormik({
    initialValues,
    onSubmit: async (values) => {
      setloader(true);
      let url = api_url + "/import/markers/data";

      const formData = new FormData();
      formData.append("file", values.csv);
      formData.append("organization_id", auth?.organization?.id);

      try {
        const response = await axios.post(url, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${auth.token}`,
          },
        });

        if (response.data.success) {
          formik.resetForm();
          setcsvData(response.data.data);
        }
      } catch (error) {
        toastify("Something went wrong.", "bg-danger");
      }
      setloader(false);
    },
  });

  const takeAction = async (action) => {
    const url = api_url + `/import/markers/update`;
    let data = {
      organization_id: auth.organization.id,
      user_id: auth.user.id,
      status: action,
    };
    try {
      const response = await axios.post(url, data, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${auth.token}`,
        },
      });
      const res = response.data;
      if (res.success) {
        toastify(res.message, "bg-success");
        setcsvData([]);
      }
    } catch (error) {}
  };
  return (
    <div className={`${csvData?.length == 0 ? "align-content-center" : ""} h-100`}>
      {loader && <Loader />}
      {csvData?.length == 0 && (
        <>
          <form onSubmit={formik.handleSubmit} className="col-md-5 mx-auto ">
            <div className="wrap">
              <label htmlFor="csv" uploadtext={"Upload CSV"} className="image-wrap border-radius-10 w-100 overflow-hidden border border-c-primary shadow uploadImage cursor-pointer" style={{ height: "200px" }}>
                <h3 className="text-center mt-3 fw-semibold">Upload CSV</h3>
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  hidden
                  name="csv"
                  id="csv"
                  onChange={(event) => {
                    handleImageChange(event);
                  }}
                />
              </label>
            </div>
          </form>
          <DownloadTemplate auth={auth} />
        </>
      )}
      {csvData?.length > 0 && (
        <>
          <div className="wrap csv-output">
            <table className="table table-bordered table-striped">
              <thead className="table-dark">
                <tr className="align-middle fs-12">
                  <th>Marker Name</th>
                  <th>Marker Type</th>
                  <th>Internal ID</th>
                  <th>Color</th>
                  <th>Longitude</th>
                  <th>Latitude</th>
                  <th>Proximity</th>
                  <th>Description</th>
                  <th>1st Group</th>
                  <th>2nd Group</th>
                  <th>3rd Group</th>
                </tr>
              </thead>
              <tbody>
                {csvData?.map((i, index) => {
                  let error = JSON.parse(i.extra);

                  return (
                    <tr key={index} className={`${i.status == 1 ? "bg-success" : "bg-danger"} align-middle text-white fs-12`} data-error={`${i.extra ? error.join(" \n ") : "no issue found."}`}>
                      <td>{i.marker_title}</td>
                      <td>{i.hazard_name}</td>
                      <td>{i.internal_id}</td>
                      <td>{i.color}</td>
                      <td>{i.longitude}</td>
                      <td>{i.latitude}</td>
                      <td>{i.proximity}</td>
                      <td>{i.description}</td>
                      <td>{i.group_name_1}</td>
                      <td>{i.group_name_2}</td>
                      <td>{i.group_name_3}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-3">
            <button
              className="btn btn-danger"
              onClick={() => {
                takeAction(0);
              }}
            >
              Cancel
            </button>
            <button
              className="btn btn-c-accent2"
              onClick={() => {
                takeAction(1);
              }}
            >
              Proceed
            </button>
          </div>
        </>
      )}

      <ToastContainer />
    </div>
  );
};

export default UploadCsv;
