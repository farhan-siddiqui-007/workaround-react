import React, { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import DataTable from "react-data-table-component";
import { deleteMember } from "../../../../assets/js/custom";
import Loader from "../../../Loader";
import AddMemberToGroup from "../group/AddMemberToGroup";

const Members = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [loader, setloader] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [addMemberToGroupModal, setaddMemberToGroupModal] = useState(false);
  const [selectedMember, setselectedMember] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  const getMembers = async () => {
    let url = `${api_url}/members`;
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
      const removeAdmin = response.data?.data.filter((item) => item.is_admin == 0);
      const removeLoggedInUser = removeAdmin.filter((item) => item.id != auth.user.id);
      setData(removeLoggedInUser);
      setFilteredData(removeLoggedInUser);
      setloader(false);
    } catch (error) {}
  };
  useEffect(() => {
    getMembers();
  }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    if (e.target.value == "") {
      setFilteredData(data);
    } else {
      const filtered = data.filter((member) => member.name.toLowerCase().includes(e.target.value.toLowerCase()) || member.email.toLowerCase().includes(e.target.value.toLowerCase()));
      setFilteredData(filtered);
    }
  };

  const columns = [
    {
      name: "Avatar",
      selector: (row) => <img src={row.image || "/assets/media/avatar.webp"} className="img-fluid w-50px aspect-ratio-1 rounded my-2" />,
    },
    {
      name: "Name",
      selector: (row) => row.name,
      sortable: true,
    },
    {
      name: "Email",
      selector: (row) => row.email,
    },
    {
      name: "Phone",
      selector: (row) => row.phone,
    },
    {
      name: "Action",
      center: "center",
      selector: (row) => (
        <div className="d-flex justify-content-center gap-2 align-items-center">
          <label className="switch sm">
            <input type="checkbox" value={row.status} checked={row.status == 1} onChange={() => toggleStatus(row.id, row.status == 1 ? 0 : 1)} />
            <span className="slider round"></span>
          </label>

          <button
            className="btn aspect-ratio-1 btn-sm btn-info"
            onClick={() => {
              setselectedMember(row);
              setaddMemberToGroupModal(true);
            }}
            data-bs-toggle="tooltip" title="Add to group"
          >
            <i className="fa-solid fa-plus"></i>
          </button>
          <button
            className="btn aspect-ratio-1 btn-sm btn-success"
            onClick={() => {
              navigate("/member/edit", { state: { member: row } });
            }}
            data-bs-toggle="tooltip" title="Edit Member"
          >
            <i className="fa-solid fa-pen-to-square"></i>
          </button>
          <button
            className="btn aspect-ratio-1 btn-sm btn-danger"
            onClick={() => {
              deleteMember(row.id, auth.token);
            }}
            data-bs-toggle="tooltip" title="Delete Member"
          >
            <i className="fa-solid fa-trash"></i>
          </button>
        </div>
      ),
    },
  ];
  const toggleStatus = (id, newStatus) => {
    setFilteredData((prevData) => prevData.map((row) => (row.id === id ? { ...row, status: newStatus } : row)));
    let url = api_url + `/members/status/update`;
    try {
      let response = axios.post(
        url,
        { id: id, status: newStatus },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      console.log(response);
    } catch (error) {}
  };
  return (
    <div>
      {loader && <Loader />}
      <div className="d-flex justify-content-end">
        <Link to={"/member/add"} className="btn btn-c-primary">
          Add Member
        </Link>
      </div>
      <hr />
      <DataTable
        columns={columns}
        data={filteredData}
        progressPending={loader}
        pagination
        highlightOnHover
        pointerOnHover
        subHeader
        subHeaderComponent={<input type="text" placeholder="Search by Name or Email" className="form-control w-25" value={search} onChange={handleSearch} />}
        noDataComponent={!loader && <div className="text-danger">No members found. Please try a different search or add members.</div>}
      />
      {addMemberToGroupModal && <AddMemberToGroup open={addMemberToGroupModal} setopen={setaddMemberToGroupModal} auth={auth} member={selectedMember} />}
    </div>
  );
};

export default Members;
