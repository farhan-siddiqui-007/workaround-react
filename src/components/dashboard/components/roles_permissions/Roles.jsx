import React, { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import DataTable from "react-data-table-component";
import { deleteMember } from "../../../../assets/js/custom";
import Loader from "../../../Loader";
import Modal from "react-responsive-modal";
import Add_Role from "./Add_Role";
import Edit_Role from "./Edit_Role";

const Roles = ({ title, setupdatedRoles }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [loader, setloader] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [addNewRole, setaddNewRole] = useState(false);
  const [editNewRole, seteditNewRole] = useState(false);
  const [selectedRole, setselectedRole] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  const getRoles = async () => {
    let url = `${api_url}/roles?organization_id=${auth?.organization?.id}`;
    try {
      const response = await axios.get(url, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${auth.token}`,
        },
      });
      const res = response.data;
      setData(res.data);
      setFilteredData(res.data);
      setupdatedRoles(res.data);
      setloader(false);
    } catch (error) {}
  };
  useEffect(() => {
    getRoles();
  }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    if (e.target.value == "") {
      setFilteredData(data);
    } else {
      const filtered = data.filter((role) => role.name.toLowerCase().includes(e.target.value.toLowerCase()));
      setFilteredData(filtered);
    }
  };

  const columns = [
    {
      name: <b>Name</b>,
      selector: (row) => row.name,
      sortable: true,
      width: "80%",
    },
    {
      name: <b>Action</b>,
      center: "center",
      selector: (row) => (
        <div className="d-flex justify-content-center gap-2 align-items-center">
          {row.organization_id != null ? (
            <button
              className="btn aspect-ratio-1 btn-sm btn-success"
              onClick={() => {
                editRole(row.id, row.name);
              }}
              data-bs-toggle="tooltip"
              title="Edit Member"
            >
              <i className="fa-solid fa-pen-to-square"></i>
            </button>
          ) : (
            <p className="btn aspect-ratio-1 btn-sm btn-secondary disabled m-0">
              <i className="fa-solid fa-pen-to-square"></i>
            </p>
          )}
          {/* <button
            className="btn aspect-ratio-1 btn-sm btn-danger"
            onClick={() => {
              deleteMember(row.id, auth.token);
            }}
            data-bs-toggle="tooltip"
            title="Delete Member"
          >
            <i className="fa-solid fa-trash"></i>
          </button> */}
        </div>
      ),
    },
  ];

  const editRole = (id, name) => {
    setselectedRole({ id, name });
    seteditNewRole(true);
  };

  return (
    <div>
      {loader && <Loader />}
      <div className="d-flex justify-content-between">
        <input type="text" placeholder="Search Role" className="form-control w-25" value={search} onChange={handleSearch} />
        <button
          type="button"
          onClick={() => {
            setaddNewRole(true);
          }}
          className="btn btn-c-primary"
        >
          Add New Role
        </button>
      </div>
      <hr />
      <DataTable columns={columns} data={filteredData} progressPending={loader} pagination highlightOnHover pointerOnHover noDataComponent={!loader && <div className="text-danger">No roles found.</div>} />
      <Modal
        center
        open={addNewRole}
        onClose={() => {
          setaddNewRole(false);
        }}
        classNames={{ overlay: "", modal: "col-md-3 border-radius-10" }}
      >
        {<Add_Role token={auth.token} getRoles={getRoles} popup={setaddNewRole} auth={auth} />}
      </Modal>

      <Modal
        center
        open={editNewRole}
        onClose={() => {
          seteditNewRole(false);
        }}
        classNames={{ overlay: "", modal: "col-md-3 border-radius-10" }}
      >
        {<Edit_Role token={auth.token} getRoles={getRoles} popup={seteditNewRole} role={selectedRole} auth={auth} />}
      </Modal>
    </div>
  );
};

export default Roles;
