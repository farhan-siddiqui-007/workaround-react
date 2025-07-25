import React, { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import DataTable from "react-data-table-component";
import { deleteMember } from "../../../../assets/js/custom";
import Loader from "../../../Loader";
import Modal from "react-responsive-modal";
import Add_Permission from "./Add_Permission";

const Permissions = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [loader, setloader] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [addNewPermission, setaddNewPermission] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  const getPermissions = async () => {
    let url = `${api_url}/permissions`;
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
      setloader(false);
    } catch (error) {}
  };
  useEffect(() => {
    getPermissions();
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
          <button
            className="btn aspect-ratio-1 btn-sm btn-success"
            onClick={() => {
              navigate("/member/edit", { state: { member: row } });
            }}
            data-bs-toggle="tooltip"
            title="Edit Member"
          >
            <i className="fa-solid fa-pen-to-square"></i>
          </button>
          <button
            className="btn aspect-ratio-1 btn-sm btn-danger"
            onClick={() => {
              deleteMember(row.id, auth.token);
            }}
            data-bs-toggle="tooltip"
            title="Delete Member"
          >
            <i className="fa-solid fa-trash"></i>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      {loader && <Loader />}
      <div className="d-flex justify-content-between">
        <input type="text" placeholder="Search Role" className="form-control w-25" value={search} onChange={handleSearch} />
        <button
          type="button"
          onClick={() => {
            setaddNewPermission(true);
          }}
          className="btn btn-c-primary"
        >
          Add New Permission
        </button>
      </div>
      <hr />
      <DataTable columns={columns} data={filteredData} progressPending={loader} pagination highlightOnHover pointerOnHover noDataComponent={!loader && <div className="text-danger">No roles found.</div>} />
      <Modal
        center
        open={addNewPermission}
        onClose={() => {
          setaddNewPermission(false);
        }}
        classNames={{ overlay: "", modal: "col-md-3 border-radius-10" }}
      >
        {<Add_Permission token={auth.token} getPermissions={getPermissions} popup={setaddNewPermission} />}
      </Modal>
    </div>
  );
};

export default Permissions;
