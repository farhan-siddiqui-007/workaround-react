import React, { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import DataTable from "react-data-table-component";
import { deleteMember, deleteMemberIndividual } from "../../../../assets/js/custom";
import Loader from "../../../Loader";
import AddMemberToGroup from "../group/AddMemberToGroup";
import Select from "react-select";

const MembersIndividual = ({ title }) => {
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
      selector: (row) => <img src={row.image || "/assets/media/avatar.webp"} className="img-fluid w-50px aspect-ratio-1 rounded-circle my-2" />,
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
      // selector: (row) => (
      //   <select
      //     className="form-select fs-12"
      //     onChange={(e) => {
      //       assignRole(row.id, e.target.value);
      //     }}
      //   >
      //     <option>Select Role</option>
      //     {roles &&
      //       roles.map((role, index) => {
      //         return (
      //           <option key={index} selected={row.role_id == role.id ? true : false} value={role.id}>
      //             {role.name}
      //           </option>
      //         );
      //       })}
      //   </select>
      // ),
      selector: (row) =>row?.is_admin?"Admin": "Member",

    },
    {
      name: "Action",
      center: "center",
      selector: (row) => (
        <div className="d-flex justify-content-center gap-2 align-items-center">
          <label className="switch sm ">
            <input  type="checkbox" value={row.status} checked={row.status == 1} onChange={() => toggleStatus(row.id, row.status == 1 ? 0 : 1)} />
            <span 
             style={{backgroundColor:row.status==1?"#172B85":"gray",}}
            className="slider round "></span>
          </label>

          {true && (
            <button
              className="btn aspect-ratio-1 btn-sm bg-c-gradient1 text-white"
              onClick={() => {
                // setselectedMember(row);
                // setaddMemberToGroupModal(true);
                navigate("/member/detail", { state: { member: row } });
              }}
              data-bs-toggle="tooltip"
              title="View Member"
            >
              <i className="fa-solid fa-eye"></i>
            </button>
          )}
          {true && (
            <button
              className="btn  btn-sm bg-c-gradient text-white"
              onClick={() => {
                navigate("/member/edit", { state: { member: row } });
              }}
              data-bs-toggle="tooltip"
              title="Edit Member"
            >
              <i className="fa-solid fa-pen-to-square"></i>
            </button>
          )}
          {true && (
            <>
              {row.id == auth.user.id ? (
                <button className="btn aspect-ratio-1 btn-sm bg-c-gradient1 text-white disabled" type="button" data-bs-toggle="tooltip" title="You cannot delete this member.">
                  <i className="fa-solid fa-trash"></i>
                </button>
              ) : (
                <button
                  className="btn aspect-ratio-1 btn-sm bg-c-gradient1 text-white"
                  onClick={() => {
                    deleteMemberIndividual(row.id, auth.token);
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
  console.log("filteredData-------->",filteredData)
  const toggleStatus = (id, newStatus) => {
    setFilteredData((prevData) => prevData.map((row) => (row.id === id ? { ...row, status: newStatus } : row)));
    let url = api_url + `/individual/members/status/update`;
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
      <div className="d-flex justify-content-end py-4">
        {auth?.permissions?.create_member && (
          <Link to={"/member/add"} className="btn bg-c-gradient1 text-white px-4 py-2 rounded">
            Add Member
          </Link>
        )}
      </div>
      <hr />
      <DataTable
         customStyles={{
          table:{
            style:{
              border:"1.5px solid rgba(0, 0, 0, 0.3)",
              borderRadius:"7px",
              padding:"10px 15px",
              marginTop:"20px",
            }
          },
          rows:{
            style:{
              padding:"10px 5px",
            }
          },
          cells:{
            style:{
              fontSize:"0.9rem",
              color:"rgba(0, 0, 0, 1)",
              // fontWeight:"500",
              fontFamily:"'Poppins', sans-serif",
            }
          },
          headCells:{
            style:{
              fontSize:"1rem",
              color:"rgba(0, 0, 0, 1)",
              fontWeight:"500",
              fontFamily:"'Poppins', sans-serif",
            }
          }
        }}
        columns={columns}
        data={filteredData}
        progressPending={loader}
        pagination
        highlightOnHover
        pointerOnHover
        subHeader
        subHeaderComponent={<input
           style={{width:"32%",padding:"0.72rem 20px",border:"1px solid rgba(0, 0, 0, 0.3)",borderRadius:"7.5px",marginRight:"-15px"}}
           type="text" placeholder="Search by Name or Email" className="form-control my-2" value={search} onChange={handleSearch} />}
        noDataComponent={!loader && <div className="text-danger">No members found. Please try a different search or add members.</div>}
      />
      {addMemberToGroupModal && <AddMemberToGroup open={addMemberToGroupModal} setopen={setaddMemberToGroupModal} auth={auth} member={selectedMember} />}
    </div>
  );
};

export default MembersIndividual;
