import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api_url } from "../../../../Data";
import axios from "axios";
import DataTable from "react-data-table-component";
import Loader from "../../../Loader";
import Swal from "sweetalert2";

const Arc_Members = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [loader, setloader] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  const getDeletedMembers = async () => {
    let url = `${api_url}/members/deleted`;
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
      setData(response.data?.data);
      setFilteredData(response.data?.data);
      setloader(false);
    } catch (error) {}
  };

  useEffect(() => {
    getDeletedMembers();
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
          <button
            className="btn btn-sm btn-info"
            onClick={() => {
              restoreMember(row.id, auth.token);
            }}
            data-bs-toggle="tooltip"
            title="Restore Member"
          >
            Restore
          </button>
        </div>
      ),
    },
  ];
  const restoreMember = (id, token) => {
    Swal.fire({
      title: "Are you sure you want to restore this member?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Restore",
      confirmButtonColor: "#0dcaf0",
      showLoaderOnConfirm: true,
      preConfirm: async (login) => {
        let url = api_url + "/members/restore/" + id;
        try {
          const response = await axios.post(
            url,
            {},
            {
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                Authorization: `Bearer ${token}`,
              },
            }
          );
          return response.data.success;
        } catch (error) {
          Swal.showValidationMessage(`
            Request failed: ${error.response?.data?.message}
          `);
        }
      },
      allowOutsideClick: () => !Swal.isLoading(),
    }).then((result) => {
      if (result.isConfirmed) {
        getDeletedMembers();
        Swal.fire({
          title: `Restored`,
          icon: "success",
        }).then(() => {
          // window.location.href = "/archive/members";
        });
      }
    });
  };
  return (
    <div>
      {loader && <Loader />}

      <DataTable
        columns={columns}
        data={filteredData}
        progressPending={loader}
        pagination
        highlightOnHover
        pointerOnHover
        subHeader
        subHeaderComponent={<input type="text" placeholder="Search by Name or Email" className="form-control w-25" value={search} onChange={handleSearch} />}
        noDataComponent={!loader && <div className="text-danger">No members found.</div>}
      />
    </div>
  );
};

export default Arc_Members;
