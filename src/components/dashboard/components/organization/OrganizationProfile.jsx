import React, { useEffect } from "react";
import { useOutletContext } from "react-router-dom";

const OrganizationProfile = ({title}) => {
  const { setchildTitle, auth } = useOutletContext();

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);
  return <div>Organization Profile</div>;
};

export default OrganizationProfile;
