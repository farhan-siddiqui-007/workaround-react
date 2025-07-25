import React, { useState } from "react";
import { api_url } from "../../../../Data";
import axios from "axios";

const Add_Role = ({ token, getRoles, popup,auth }) => {
  const [role_name, setrole_name] = useState("");
  const [error, seterror] = useState("");
  const addRole = async () => {
    seterror("");

    const url = api_url + `/roles`;
    try {
      const response = await axios.post(
        url,
        { name: role_name,organization_id:auth?.organization?.id },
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
          <h5 className="fw-bold m-0">Add Role</h5>
          <hr />
          <input
            type="text"
            className="form-control"
            name="role_name"
            onChange={(e) => {
              setrole_name(e.target.value);
            }}
          />
          <div className="text-center mt-3">
            {error && <p className="text-danger small">{error}</p>}
            <button type="button" onClick={addRole} className="btn btn-c-primary" disabled={role_name == "" ? true : false}>
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Add_Role;
