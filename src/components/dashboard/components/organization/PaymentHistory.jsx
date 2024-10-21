import React, { useEffect } from "react";
import { useOutletContext } from "react-router-dom";

const PaymentHistory = ({title}) => {
  const { setchildTitle,auth } = useOutletContext();

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);
  return <div>Payment History</div>;
};

export default PaymentHistory;
