import React from "react";
import { useNavigate } from "react-router-dom";

const Unauthorized = () => {
  const navigate = useNavigate();
  return (
    <div className="bg-c-gradient h-100vh align-content-center text-center text-white">
      <i className="fa-solid fa-lock mb-5" style={{ fontSize: "10rem" }}></i>
      <h1 className="">401 - Unauthorized</h1>
      <button className="btn btn-light" onClick={() => navigate(-1)}>
        Go Back
      </button>
    </div>
  );
};

export default Unauthorized;
