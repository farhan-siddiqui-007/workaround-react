import React, { useEffect, useState } from "react";
import Modal from "react-responsive-modal";
import axios from "axios";
import { api_url } from "../../../../Data";
import DataTable from "react-data-table-component";
import Select from "react-select";
import { toastify } from "../../../../assets/js/custom";
import { ToastContainer } from "react-toastify";
import Loader from "../../../Loader";

const AddMemberToGroup = ({ auth, open, setopen, member }) => {
  const [groups, setgroups] = useState([]);
  const [loader, setloader] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  const handleChange = (selectedOption) => {
    setSelectedOption(selectedOption);
  };

  let groupIds = member?.groups.map((i) => i.id);
  var options = groups.filter((i) => !groupIds.some((gi) => gi == i.id)).map((grp) => ({ value: grp.id, label: grp.name }));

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

  useEffect(() => {
    getGroups();
    console.log(member, "member");
  }, []);

  const addToGroup = async () => {
    setloader(true);
    let url = api_url + `/groups/${selectedOption?.value}/members/add`;
    try {
      const response = await axios.post(
        url,
        { group_id: selectedOption?.value, members: [{id:member?.id,is_admin:0}] },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (response.data.success) {
        toastify(
          "Member added to group",
          "bg-success",
          () => {
            window.location.reload();
          },
          200
        );
      }
    } catch (error) {}
    setloader(false);
  };

  return (
    <div>
      {loader && <Loader />}
      <Modal
        open={open}
        onClose={() => {
          setopen(false);
        }}
        center
        classNames={{ overlay: "", modal: "col-md-4 border-radius-10" }}
      >
        <div className="card p-3 border-0">
          <div className="members">
            <div className="d-flex align-items-center gap-3">
              <img src={member.image || "/assets/media/avatar.webp"} className="img-fluid w-75px aspect-ratio-1 rounded-circle" alt="" />
              <h4>{member.name}</h4>
            </div>
            <hr />
            <div className="overflow-scroll" style={{ minHeight: "150px" }}>
              <Select value={selectedOption} onChange={handleChange} options={options} isMulti={false} />
            </div>
            <hr />
            <div className="d-flex justify-content-between">
              {selectedOption ? (
                <button className="btn btn-sm btn-c-primary" onClick={addToGroup}>
                  Add to Group
                </button>
              ) : (
                <button className="btn btn-sm btn-c-primary disabled">Add to Group</button>
              )}
            </div>
          </div>
        </div>
      </Modal>
      <ToastContainer />
    </div>
  );
};

export default AddMemberToGroup;
