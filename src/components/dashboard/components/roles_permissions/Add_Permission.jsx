import React, { useState } from "react";
import { api_url } from "../../../../Data";
import axios from "axios";

const Add_Permission = ({ token, getPermissions, popup }) => {
  const [permission_name, setpermission_name] = useState("");
  const [error, seterror] = useState("");
  const addPermission = async () => {
    seterror("");
    const url = api_url + `/permissions`;
    try {
      const response = await axios.post(
        url,
        { name: permission_name },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      getPermissions();
      setpermission_name("");
      popup(false);
    } catch (error) {
      if (error) {
        seterror(error.response.data.message);
      }
    }
  };
  return (
    <div>
      <div className="wrap p-3">
        <div>
          <h5 className="fw-bold m-0">Add Permission</h5>
          <hr />
          <input
            type="text"
            className="form-control"
            name="permission_name"
            onChange={(e) => {
              setpermission_name(e.target.value);
            }}
          />
          <div className="text-center mt-3">
            {error && <p className="text-danger small">{error}</p>}
            <button type="button" onClick={addPermission} className="btn btn-c-primary" disabled={permission_name == "" ? true : false}>
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Add_Permission;
