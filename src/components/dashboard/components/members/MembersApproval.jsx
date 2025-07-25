import React, { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import DataTable from "react-data-table-component";
import Loader from "../../../Loader";
import AddMemberToGroup from "../group/AddMemberToGroup";
import { boolean } from "yup";
import { ToastContainer } from "react-toastify";
import { toastify } from "../../../../assets/js/custom";

const MembersApproval = ({ title, group_id }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [loader, setloader] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [addMemberToGroupModal, setaddMemberToGroupModal] = useState(false);
  const [selectedMember, setselectedMember] = useState("");
  const [selectedData, setselectedData] = useState([]);
  const [clearRows, setclearRows] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  const getAllMembers = async () => {
    // let url = `${api_url}/groups/10/members`;
    let url = `${api_url}/groups/organization/members`;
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

      const pendingAndRejected = response.data?.data.filter((item) => item.status == 0 || item.status == 2);
      setData(pendingAndRejected);
      setFilteredData(pendingAndRejected);
      setloader(false);
    } catch (error) {}
  };
  const getAllMembersForGroup = async () => {
    let url = `${api_url}/groups/${group_id}/members`;
    try {
      const response = await axios.get(url, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${auth.token}`,
        },
      });

      const pendingAndRejected = response.data?.data.filter((item) => item.status == 0 || item.status == 2);
      setData(pendingAndRejected);
      setFilteredData(pendingAndRejected);
      setloader(false);
    } catch (error) {}
  };
  useEffect(() => {
    if (group_id) {
      getAllMembersForGroup();
    } else {
      getAllMembers();
    }
  }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    if (e.target.value == "") {
      setFilteredData(data);
    } else {
      const filtered = data.filter((member) => member?.user.name.toLowerCase().includes(e.target.value.toLowerCase()) || member?.user.email.toLowerCase().includes(e.target.value.toLowerCase()));
      setFilteredData(filtered);
    }
  };

  const columns = [
    !group_id && {
      name: "Avatar",
      selector: (row) => <img src={row?.user?.image || "/assets/media/avatar.webp"} className="img-fluid w-50px aspect-ratio-1 rounded my-2" />,
    },
    {
      name: "Name",
      selector: (row) => row?.user?.name,
      sortable: true,
    },
    {
      name: "Email",
      selector: (row) => row?.user?.email,
    },
    !group_id && {
      name: "Group",
      sortable: true,
      selector: (row) => row?.group?.name,
    },
    {
      name: "Status",
      center: "center",
      selector: (row) => (row.status == 2 ? <span className="badge bg-danger p-1 px-3">Rejected</span> : <span className="badge bg-warning text-dark p-1 px-3">Pending</span>),
    },
    {
      name: "Action",
      center: "center",
      selector: (row) => (
        <div className="d-flex justify-content-center gap-2">
          <button
            className="btn btn-sm btn-success fs-12"
            disabled={selectedData.length > 0 ? true : false}
            onClick={() => {
              takeAction(1, row.id);
            }}
          >
            Approve
          </button>
          <button
            className="btn btn-sm btn-danger fs-12"
            disabled={selectedData.length > 0 ? true : false || row.status != 2 ? false : true}
            onClick={() => {
              if (row.status !== 2) {
                takeAction(2, row.id);
              }
            }}
          >
            Rejected
          </button>
        </div>
      ),
    },
  ].filter(Boolean);

  const handleSelectedRows = (data) => {
    setselectedData(data.selectedRows);
  };
  useEffect(() => {}, [selectedData]);

  const takeAction = async (status, id) => {
    let url = api_url + `/groups/members/update/status`;
    let singleData = { id, status };
    let bulkData = selectedData.map((i) => i.id);

    bulkData = bulkData.map((i) => {
      return {
        id: i,
        status: status,
      };
    });
    let data = {
      group_members: selectedData?.length > 0 ? bulkData : { singleData },
    };

    try {
      let response = await axios.post(url, data, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${auth.token}`,
        },
      });
      if (response.data.success) {
        toastify(`Member ${status == 1 ? "Approved" : "Rejected"} Successfully`, "bg-success");
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      }
    } catch (error) {}
  };
  return (
    <div>
      {loader && <Loader />}
      <div className="d-flex justify-content-between">
        <div className="wrap">
          {selectedData?.length > 0 && (
            <div className="d-flex justify-content-center gap-2 align-items-center">
              <h6 className="m-0 fw-bold">Bulk Action</h6>
              <button
                className="btn btn-sm btn-success"
                onClick={() => {
                  takeAction(1);
                }}
              >
                Approve
              </button>
              <button
                className="btn btn-sm btn-danger"
                onClick={() => {
                  takeAction(2);
                }}
              >
                Rejected
              </button>
            </div>
          )}
        </div>
        <input type="text" placeholder="Search by Name or Email" className="form-control w-25" value={search} onChange={handleSearch} />
      </div>
      <DataTable
        columns={columns}
        data={filteredData}
        selectableRows
        onSelectedRowsChange={handleSelectedRows}
        clearSelectedRows={clearRows}
        progressPending={loader}
        pagination
        highlightOnHover
        pointerOnHover
        // subHeader
        // subHeaderComponent={<input type="text" placeholder="Search by Name or Email" className="form-control w-25" value={search} onChange={handleSearch} />}
        noDataComponent={!loader && <div className="text-danger">No members found. Please try a different search or add members.</div>}
      />
      {addMemberToGroupModal && <AddMemberToGroup open={addMemberToGroupModal} setopen={setaddMemberToGroupModal} auth={auth} member={selectedMember} />}
      <ToastContainer />
    </div>
  );
};

export default MembersApproval;
