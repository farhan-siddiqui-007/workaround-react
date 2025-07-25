import React, { useState } from "react";
import { api_url } from "../../../../Data";
import axios from "axios";

const Edit_Role = ({ token, getRoles, popup, role, auth }) => {
  const [role_name, setrole_name] = useState(role.name);
  const [error, seterror] = useState("");
  const editRole = async () => {
    seterror("");

    const url = api_url + `/roles/${role.id}`;
    try {
      const response = await axios.put(
        url,
        { name: role_name, organization_id: auth?.organization?.id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      getRoles();
      setrole_name("");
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
          <h5 className="fw-bold m-0">Edit Role</h5>
          <hr />
          <input
            type="text"
            className="form-control"
            name="role_name"
            value={role_name}
            onChange={(e) => {
              setrole_name(e.target.value);
            }}
          />
          <div className="text-center mt-3">
            {error && <p className="text-danger small">{error}</p>}
            <button type="button" onClick={editRole} className="btn btn-c-primary" disabled={role_name == "" ? true : false}>
              Update
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Edit_Role;
