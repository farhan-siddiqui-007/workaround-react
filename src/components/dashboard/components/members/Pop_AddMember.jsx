import React from "react";
import Modal from "react-responsive-modal";
import AddMember from "./AddMember";

const Pop_AddMember = ({ isopen, setisopen, group }) => {
  return (
    <div>
      <Modal
        open={isopen}
        onClose={() => {
          setisopen(false);
        }}
        center
        classNames={{ overlay: "", modal: "col-md-6 border-radius-10" }}
      >
        <h5 className="m-0">Add New Member</h5>
        <div className="card border-0">
          <hr className="mb-0" />
          <AddMember group={group} />
        </div>
      </Modal>
    </div>
  );
};

export default Pop_AddMember;
