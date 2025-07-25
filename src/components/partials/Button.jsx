import React from "react";

const Button = ({ type = "button", text, classes, btnLoader, ...restProp }) => {
  return (
    <button className={`${classes ? classes : "btn button-gradient1-border"} ${btnLoader ? "disabled gt-off lt-off" : ""}`} type={type} {...restProp}>
      {btnLoader ? (
        <div className="d-flex">
          <div className="spinLoader me-1"></div> {text}{" "}
        </div>
      ) : (
        text
      )}
    </button>
  );
};

export default Button;
