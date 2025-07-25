import React, { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import DataTable from "react-data-table-component";
import { deleteMember } from "../../../../assets/js/custom";
import Loader from "../../../Loader";
import AddMemberToGroup from "../group/AddMemberToGroup";
import Select from "react-select";

const Members = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [loader, setloader] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [addMemberToGroupModal, setaddMemberToGroupModal] = useState(false);
  const [selectedMember, setselectedMember] = useState("");
  const [roles, setroles] = useState([]);
  const [options, setoptions] = useState([]);
  const [selectedRole, setselectedRole] = useState();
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
      const data = response.data?.data;
      const removeAdmin = data.filter((item) => item.is_admin == 0);
      const removeLoggedInUser = data.filter((item) => item.id != auth.user.id);
      setData(data);
      setFilteredData(data);
      setloader(false);
    } catch (error) {}
  };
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
      setroles(res.data);
      setoptions(
        res.data.map((i) => {
          // return {
          //   value: i.id,
          //   label: i.name,
          // };
          return <option value="{i.id}">{i.name}</option>;
        })
      );
      setloader(false);
    } catch (error) {}
  };
  useEffect(() => {
    localStorage.removeItem("member")
    getMembers();
    getRoles();
  }, []);
  const handleRoleChange = (selectedOpt) => {
    setselectedRole(selectedOpt);
  };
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
      name: "Role",
      // selector: (row) => <Select value={selectedRole} onChange={handleRoleChange} options={options} isMulti={false} placeholder={"Select Role"} className="w-100 setro" />,
      selector: (row) => (
        <select
          className="form-select fs-12"
          onChange={(e) => {
            assignRole(row.id, e.target.value);
          }}
        >
          <option>Select Role</option>
          {roles &&
            roles.map((role, index) => {
              return (
                <option key={index} selected={row.role_id == role.id ? true : false} value={role.id}>
                  {role.name}
                </option>
              );
            })}
        </select>
      ),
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

          {auth?.permissions?.add_members_to_group && (
            <button
              className="btn aspect-ratio-1 btn-sm btn-info"
              onClick={() => {
                setselectedMember(row);
                setaddMemberToGroupModal(true);
              }}
              data-bs-toggle="tooltip"
              title="Add to group"
            >
              <i className="fa-solid fa-plus"></i>
            </button>
          )}
          {auth?.permissions?.view_member && (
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
          )}
          {auth?.permissions?.delete_member && (
            <>
              {row.id == auth.user.id ? (
                <button className="btn aspect-ratio-1 btn-sm btn-danger disabled" type="button" data-bs-toggle="tooltip" title="You cannot delete this member.">
                  <i className="fa-solid fa-trash"></i>
                </button>
              ) : (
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
              )}
            </>
          )}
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
    } catch (error) {}
  };

  const assignRole = async (user_id, role_id) => {
    setloader(true);
    const url = api_url + `/user/assign-role`;
    try {
      const response = await axios.post(
        url,
        { user_id: user_id, role_id: role_id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (response.data.success) {
        const updatedFiltered = filteredData.map((item) => (item.id == user_id ? { ...item, role_id: role_id } : item));
        setFilteredData(updatedFiltered);
        getMembers();
      }
    } catch (error) {}
    setloader(false);
  };
  return (
    <div>
      {loader && <Loader />}
      <div className="d-flex justify-content-end">
        {auth?.permissions?.create_member && (
          <Link to={"/member/add"} className="btn btn-c-primary">
            Add Member
          </Link>
        )}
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
