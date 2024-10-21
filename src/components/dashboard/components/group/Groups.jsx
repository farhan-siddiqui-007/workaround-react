import { useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { createGroup } from "../../../../schemas/Validation";
import FieldError from "../../../partials/FieldError";
import { api_url } from "../../../../Data";
import axios from "axios";
import { deleteGroup, toastify } from "../../../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import Loader from "../../../Loader";
import AddMembersToGroup from "./AddMembersToGroup";

const Groups = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [groups, setgroups] = useState([]);
  const [loader, setloader] = useState(false);
  const [openModal, setopenModal] = useState(false);
  const [selectedGroup, setselectedGroup] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  useEffect(() => {
    getGroups();
  }, []);

  const getGroups = async () => {
    let url = api_url + "/groups";
    setloader(true);
    try {
      const response = await axios.post(
        url,
        { organization_id: auth?.organization?.id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (response.data.success) {
        setgroups(response.data.data);
        // toastify("Group created successfully", "bg-success");
      }
    } catch (error) {
      //   toastify("Something went wrong.", "bg-danger");
    }
    setloader(false);
  };

  const navigateGroup = (group) => {
    navigate("/group/detail", { state: { group } });
  };

  return (
    <div>
      {loader && <Loader />}
      <div className="row">
        {groups &&
          (auth?.user?.is_admin ? groups : groups.filter((i) => i.status == 1)).map((grp, index) => {
            return (
              <div key={index} className="col-md-3 mb-3">
                <div className="card shadow text-center h-100 position-relative groupCard overflow-hidden border-radius-10 cursor-pointer">
                  {grp.status == 0 && <p className="bg-danger text-white position-absolute start-0 rounded-end p-1 px-2 fs-12 m-0">Inactive</p>}
                  <div
                    className="wrap p-3"
                    onClick={() => {
                      navigateGroup(grp);
                    }}
                  >
                    <div className="image-wrap w-100px aspect-ratio-1 overflow-hidden rounded-circle border border-c-primary mx-auto">
                      <img src={grp.avatar || "assets/media/avatar.webp"} className="img-fluid w-100 h-100 object-fit-cover" alt="group" id="mainImage" />
                    </div>
                    <h6 className="my-2 text-overflow-2 fw-bold">{grp.name}</h6>
                    <p className="text-overflow-2 mb-4 fs-12">{grp.description}</p>
                    <p className="position-absolute bottom-0 w-100 text-center m-0 bg-c-gradient start-50 translate-middle-x text-white fs-12 py-2">
                      <b>{grp?.member_count || 0}</b> Members
                    </p>
                  </div>
                  <div className="position-absolute action end-0 top-0 mt-2 me-3 animate__animated animate__fadeIn">
                    <ul className="list-unstyled">
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            navigate("/group/edit", { state: { group: grp } });
                          }}
                          className="btn text-start p-0 text-success rounded-0 w-100 fs-16"
                          data-bs-toggle="tooltip"
                          title="Edit"
                        >
                          <i className="fa-solid fa-pen-to-square"></i>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            deleteGroup(grp.id, auth?.token);
                          }}
                          className="btn text-start text-danger p-0 rounded-0 w-100 fs-16"
                          data-bs-toggle="tooltip"
                          title="Delete"
                        >
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </li>
                    </ul>
                  </div>
                  <button
                    className="btn position-absolute start-0 top-0 mt-4"
                    onClick={() => {
                      setopenModal(true);
                      setselectedGroup(grp);
                    }}
                  >
                    <i className="fa-solid fa-gear"></i>
                  </button>
                </div>
              </div>
            );
          })}
      </div>
      {openModal && <AddMembersToGroup open={openModal} setopen={setopenModal} auth={auth} group={selectedGroup} />}
    </div>
  );
};

export default Groups;
