import axios from "axios";
import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import Select from "react-select";
import { api_url } from "../../../../Data";
import Loader from "../../../Loader";
import { ToastContainer } from "react-toastify";
import { toastify } from "../../../../assets/js/custom";
import Roles from "./Roles";

const AssignPermissionsToRole = ({ title }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [loader, setloader] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedRole, setselectedRole] = useState();
  const [options, setoptions] = useState([]);
  const [permissionIds, setPermissionIds] = useState([]);
  const [search, setsearch] = useState("");
  const [updatedRoles, setupdatedRoles] = useState("");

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

      let filtered = res.data.filter((i) => i.organization_id != null);

      if (filtered.length > 0) {
        setoptions(
          filtered.map((i) => {
            return {
              value: i.id,
              label: i.name,
            };
          })
        );
        setselectedRole({ label: filtered[0].name, value: filtered[0].id });
        getPermissionByRole(filtered[0].id);
        getPermissions();
      }

      setloader(false);
    } catch (error) {}
  };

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

  const getPermissionByRole = async (role) => {
    const url = api_url + `/user/roles/${role}/permissions`;
    setloader(true);
    try {
      const response = await axios.get(url, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${auth.token}`,
        },
      });
      const res = response.data;
      setPermissionIds(res.data);
      setloader(false);
    } catch (error) {}
  };
  useEffect(() => {
    getRoles();
  }, []);
  useEffect(() => {
    getRoles();
  }, [updatedRoles]);

  useEffect(() => {
    let searchVal = search.toLocaleLowerCase();
    let filtered = data.filter((data) => data?.name.toLocaleLowerCase()?.includes(searchVal));
    setFilteredData(filtered);
  }, [search]);

  const handleRoleChange = (selectedOpt) => {
    setselectedRole(selectedOpt);
    getPermissionByRole(selectedOpt.value);
    getPermissions();
  };
  const permissionToggle = (id, action) => {
    setPermissionIds((prev) => {
      if (action) {
        if (!prev.includes(id)) {
          return [...prev, id];
        }
      } else {
        return prev.filter((pid) => pid !== id);
      }

      return prev;
    });
  };

  const savePermission = async () => {
    setloader(true);
    const url = api_url + `/user/update-role-permissions`;
    try {
      const response = await axios.post(
        url,
        { role_id: selectedRole.value, permissions: permissionIds },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      toastify("Permissions set successfully", "bg-success");
    } catch (error) {}
    setloader(false);
  };
  return (
    <div>
      {loader && <Loader />}
      <ul className="nav nav-pills mb-3" id="pills-tab" role="tablist">
        {auth?.permissions?.manage_permissions && (
          <li className="nav-item" role="presentation">
            <button className="btn btn-c-outline-accent2 active" id="pill_permissions" data-bs-toggle="pill" data-bs-target="#p_permissions" type="button" role="tab" aria-controls="p_permissions" aria-selected="true">
              Manage Permissions
            </button>
          </li>
        )}
        {auth?.permissions?.manage_roles && (
          <li className="nav-item ms-2" role="presentation">
            <button className="btn btn-c-outline-accent2" id="pill_roles" data-bs-toggle="pill" data-bs-target="#p_roles" type="button" role="tab" aria-controls="p_roles" aria-selected="false">
              Manage Roles
            </button>
          </li>
        )}
      </ul>
      <div className="tab-content" id="pills-tabContent">
        <div className="tab-pane fade show active showScroll" id="p_permissions" role="tabpanel" aria-labelledby="pill_permissions">
          {options.length > 0 ? (
            <>
              <div className="d-flex justify-content-between">
                <div className="d-flex gap-2 align-items-center w-25">
                  <Select value={selectedRole} onChange={handleRoleChange} options={options} isMulti={false} placeholder={"Select Role"} className="w-100" />
                  <button className="btn btn-c-primary btn-sm" onClick={savePermission}>
                    Save
                  </button>
                </div>
                <input
                  type="text"
                  className="form-control w-25"
                  placeholder="Search Permission"
                  onChange={(e) => {
                    setsearch(e.target.value);
                  }}
                />
              </div>
              <hr />
              <ul className="list-group list-group-flush border-bottom border-dark">
                <li className="list-group-item">
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="fw-bold">Permission Name</span>
                    <span className="fw-bold w-15per text-center">Action</span>
                  </div>
                </li>
              </ul>
              <ul className="list-group list-group-flush permissionUl">
                {filteredData &&
                  filteredData.map((d, index) => {
                    return (
                      <li key={index} className={`list-group-item ${d.name == "manage_permissions" && auth.user.is_admin == 1 ? "disabled opacity-50" : ""}`}>
                        <div className="d-flex align-items-center justify-content-between">
                          <span>{d.name}</span>
                          <div className="d-flex gap-1 w-15per justify-content-center">
                            <button
                              className={`btn ${!permissionIds.includes(d.id) ? "btn-danger" : "btn-outline-danger"}`}
                              onClick={() => {
                                permissionToggle(d.id, false);
                              }}
                            >
                              OFF
                            </button>
                            <button
                              className={`btn px-3 ${permissionIds.includes(d.id) ? "btn-success" : "btn-outline-success"}`}
                              onClick={() => {
                                permissionToggle(d.id, true);
                              }}
                            >
                              ON
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
              </ul>
            </>
          ) : (
            <span className="min-height-400 d-block d-grid align-content-center text-center">
              <p>Please add new role to manage permissions.</p>
            </span>
          )}
        </div>
        <div className="tab-pane fade" id="p_roles" role="tabpanel" aria-labelledby="pill_roles">
          <Roles setupdatedRoles={setupdatedRoles} />
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};

export default AssignPermissionsToRole;
