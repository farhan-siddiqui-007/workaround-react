import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import DynamicStyles from "../../../partials/DynamicStyles";
import Swal from "sweetalert2";
import { deleteGroup } from "../../../../assets/js/custom";

const GroupDetail = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [group, setgroup] = useState();
  const [loader, setloader] = useState(false);
  const getState = useLocation().state || "";
  const navigate = useNavigate();

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  useEffect(() => {
    if (getState.group) {
      setgroup(getState.group);
      console.log(getState.group);
    } else {
      navigate("/groups");
    }
  }, []);
  DynamicStyles();

  return (
    <div>
      <div className="wrap">
        <div className="position-relative bg-c-gradient1 groupBanner image-wrap border-radius-10 w-100 border overflow-hidden border-dark shadow banner" style={{ height: "250px" }}>
          <img src={(group && group?.banner) || "/assets/media/avatar.webp"} alt="banner" className="img-fluid w-100 h-100 object-fit-cover c-opacity-[0.2]" />
          <div className="row align-items-center position-absolute start-50 top-50 translate-middle col-8">
            <div className="col-md-3">
              <div className="profile-wrap aspect-ratio-1 border border-white border-radius-10 overflow-hidden border-3">
                <img src={(group && group?.avatar) || "/assets/media/avatar.webp"} className="w-100 h-100 object-fit-cover" alt="avatar" />
              </div>
            </div>
            <div className="col-md-9">
              <div className="text-dark">
                <h5 className="fw-bold">{(group && group?.name) || ""}</h5>
                <p className="fs-14 m-0">{(group && group?.description) || ""}</p>
              </div>
            </div>
          </div>
          <div className="position-absolute end-0 top-0 mt-2 me-3 animate__animated animate__zoomIn">
            <ul className="list-unstyled ">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    navigate("/group/edit", { state: { group } });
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
                    deleteGroup(group.id, auth?.token);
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
        </div>
      </div>
    </div>
  );
};

export default GroupDetail;
