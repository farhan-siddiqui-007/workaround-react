import React, { useEffect } from "react";
import { useOutletContext } from "react-router-dom";

const Subscription = ({ title }) => {
  const { setchildTitle,auth } = useOutletContext();

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);
  return <div>Subscription Plans</div>;
};

export default Subscription;
