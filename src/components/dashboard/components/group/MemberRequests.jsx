import React, { useEffect, useState } from "react";
import { api_url } from "../../../../Data";
import axios from "axios";
import DataTable from "react-data-table-component";
import { useOutletContext } from "react-router-dom";
import Loader from "../../../Loader";

const MemberRequests = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [loader, setloader] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [groups, setgroups] = useState([]);

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  const getGroups = async () => {
    let url = api_url + "/groups";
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
      setgroups(res.data);
    }
  };
  const getRequests = async () => {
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
      const res = response.data;
      //   const removeAdmin = response.data?.data.filter((item) => item.is_admin == 0);
      const pending = res.data.filter((item) => item.status != 0 && item.status != 2);
      setData(pending);
      setFilteredData(pending);
      setloader(false);
    } catch (error) {}
  };

  const approveMember = async (group_id, user_id, row) => {
    const updatedData = filteredData.map((item) => (item.user_id == user_id ? { ...item, temp_status: "rejected" } : item));
    console.log(filteredData);

    setFilteredData(updatedData);
    let url = `${api_url}/groups/${group_id}/members/${user_id}/approve`;
    // try {
    //   const response = await axios.post(
    //     url,
    //     {},
    //     {
    //       headers: {
    //         "Content-Type": "application/x-www-form-urlencoded",
    //         Authorization: `Bearer ${auth.token}`,
    //       },
    //     }
    //   );
    //   if (response.data.success) {
    //     setTimeout(() => {
    //       getGroups();
    //     }, 3000);
    //   }
    // } catch (error) {}
  };
  const rejectMember = async (group_id, user_id) => {
    let url = `${api_url}/groups/${group_id}/members/${user_id}/deny`;

    try {
      const response = await axios.post(
        url,
        {},
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (response.data.success) {
        setTimeout(() => {
          getGroups();
        }, 3000);
      }
    } catch (error) {}
  };
  useEffect(() => {
    getRequests();
    getGroups();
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
      name: "Group",
      selector: (row) => groups?.find((i) => i.id == row.group_id)?.name,
    },
    {
      name: "Action",
      center: "center",
      selector: (row) => (
        <div className="d-flex justify-content-center gap-2">
          <button
            className="btn btn-sm btn-success"
            onClick={() => {
              approveMember(row.group_id, row.user_id);
            }}
          >
            Approve
          </button>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => {
              rejectMember(row.group_id, row.user_id);
            }}
          >
            Reject
          </button>
        </div>
      ),
    },
  ];

  const conditionalStyle = [
    {
      when: (row) => row.temp_status === "approved",
      style: {
        animation: "1s animate__slideLeft", // Animation class
      },
    },
    {
      when: (row) => row.status === "rejected",
      style: {
        backgroundColor: "#f8d7da", // Red background for rejected rows
        color: "#721c24",
      },
    },
  ];

  return (
    <div>
      {loader && <Loader />}
      <div className="d-flex justify-content-end"></div>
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
        noDataComponent={!loader && <div className="text-danger">No requests available.</div>}
        conditionalRowStyles={conditionalStyle}
      />
    </div>
  );
};

export default MemberRequests;
