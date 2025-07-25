import React from "react";

const FieldError = ({field, formik}) => {
  return <div>{formik.touched[field] && formik.errors[field] ? <div className="error text-danger text-capitalize fs-12">{formik.errors[field]}</div> : null}</div>;
};

export default FieldError;
