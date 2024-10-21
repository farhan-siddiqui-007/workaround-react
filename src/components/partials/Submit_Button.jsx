import React from "react";

const Submit_Button = ({ text, classes, btnLoader }) => {
  return (
    <button className={`${classes ? classes : "btn button-gradient1-border"} ${btnLoader ? "disabled gt-off lt-off" : ""}`} type="submit">
      {btnLoader ? <div className="d-flex"><div className="spinLoader me-1"></div> {text} </div> : text}
    </button>
  );
};

export default Submit_Button;
