import React, { useEffect, useState } from "react";
import Modal from "react-responsive-modal";
import axios from "axios";
import { api_url } from "../../../../Data";
import DataTable from "react-data-table-component";
import SendInvite from "./SendInvite";
import SendCode from "./SendCode";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import { getGroupMembers, toastify } from "../../../../assets/js/custom";
import Loader from "../../../Loader";
import Pop_AddMember from "../members/Pop_AddMember";

const AddMembersToGroup = ({ auth, open, setopen, group, showMembers }) => {
  const [members, setMembers] = useState([]);
  const [groups, setgroups] = useState([]);
  const [loader, setloader] = useState(true);
  const [selectedGroup, setselectedGroup] = useState(null);
  const [clearRows, setclearRows] = useState(false);
  const [groupMembers, setgroupMembers] = useState([]);
  //   -----
  const [search, setsearch] = useState("");
  const [filteredData, setfilteredData] = useState([]);
  const [selectedData, setselectedData] = useState([]);
  const [inviteModal, setinviteModal] = useState(false);
  const [codeModal, setcodeModal] = useState(false);
  const [addMemberModal, setaddMemberModal] = useState(false);

  var options = groups.map((grp) => ({ value: grp.id, label: grp.name, code: grp.code, data: grp }));
  // Fetch Members from API
  const getMembers = async () => {
    let url = `${api_url}/members`;
    try {
      const response = await axios.post(
        url,
        { organization_id: auth.organization.id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      let membersData = response.data?.data;
      // let updateDataWithRole = membersData
      //   ?.filter((i) => i.is_admin == 0)
      //   .map((item) => ({
      //     ...item,
      //     role: membersData.is_admin ? 1 : 0,
      //   }));
      setMembers(membersData);
      setfilteredData(membersData);
    } catch (error) {
      console.error("Error fetching members", error);
    }
    // setloader(false);
  };

  const getGroups = async () => {
    let url = api_url + "/groups";
    setloader(true);
    try {
      const response = await axios.post(
        url,
        { organization_id: auth?.organization?.id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (response.data.success) {
        setgroups(response.data.data);
        // toastify("Group created successfully", "bg-success");
      }
    } catch (error) {
      //   toastify("Something went wrong.", "bg-danger");
    }
    !group && setloader(false);
  };

  useEffect(() => {
    if (group?.id) {
      fetchGroupMembers(group.id);
      setselectedGroup({ value: group.id, label: group.name, code: group.code, data: group });
    }
    getMembers();
    getGroups();
  }, []);

  const fetchGroupMembers = async (id) => {
    setloader(true);
    const response = await getGroupMembers(id, auth.token);

    if (response.success) {
      setgroupMembers(response.data);
    }
    setloader(false);
  };
  //   -------------------------

  const handleDTSearch = (e) => {
    setsearch(e.target.value);
    if (e.target.value == "") {
      setfilteredData(members);
    } else {
      const filtered = members.filter((member) => member.name.toLowerCase().includes(e.target.value.toLowerCase()) || member.email.toLowerCase().includes(e.target.value.toLowerCase()));
      setfilteredData(filtered);
    }
  };

  const handleSelectedRows = (data) => {
    setselectedData(data.selectedRows);
  };

  const columns = [
    {
      name: "Name",
      width: "25%",
      selector: (row) => <span className="fs-12">{row.name}</span>,
      sortable: true,
    },
    {
      name: "Email",
      width: "40%",
      selector: (row) => <span className="fs-12">{row.email}</span>,
    },
    {
      name: "Role",
      width: "35%",
      center: "true",
      selector: (row) => (
        <div className="px-4">
          <select
            className="form-select fs-12"
            onChange={(e) => {
              handleRoleChange(e, row);
            }}
            defaultValue={row.is_admin}
            disabled={!selectedData.some((selectedRow) => selectedRow.id === row.id)}
          >
            <option value={0}>Member</option>
            <option value={1}>Admin</option>
          </select>
        </div>
      ),
    },
  ];
  const handleRoleChange = (e, row) => {
    const updatedMembers = selectedData.map((member) => (member.id === row.id ? { ...member, role: parseInt(e.target.value) } : member));
    setselectedData(updatedMembers);
  };

  const addToGroup = async () => {
    setloader(true);
    const member_ids = selectedData.map((i) => i.id);
    const memberArray = selectedData.map((i) => {
      return {
        id: i?.id,
        is_admin: i?.role || 0,
      };
    });
    // console.log(memberArray);
    // return;

    const groupId = group ? group?.id : selectedGroup?.value;
    let url = api_url + `/groups/${groupId}/members/add`;
    try {
      const response = await axios.post(
        url,
        { group_id: groupId, members: memberArray },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (response.data.success) {
        toastify(
          "Members added to group",
          "bg-success",
          () => {
            window.location.reload();
          },
          200
        );
      }
    } catch (error) {}
    setloader(false);
  };

  const handleSelectedGroup = (selectedGroup) => {
    setselectedData([]);
    setclearRows(!clearRows);
    setselectedGroup(selectedGroup);
    fetchGroupMembers(selectedGroup.value);
  };

  return (
    <div>
      <Modal
        open={open}
        onClose={() => {
          setopen(false);
        }}
        center
        classNames={{ overlay: "", modal: "col-md-6 border-radius-10" }}
      >
        {loader && <Loader />}
        <div className="card p-3 border-0">
          <div className="members">
            <hr />
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="m-0">Members</h5>
              {selectedGroup && (
                <button
                  className="btn btn-c-primary btn-sm"
                  onClick={() => {
                    setaddMemberModal(true);
                  }}
                >
                  Add New Member
                </button>
              )}
            </div>
            <hr />

            <div className="wrap d-flex justify-content-between align-items-center gap-5">
              {group ? <h6 className="m-0 fw-bold">{group.name}</h6> : <Select value={selectedGroup} onChange={handleSelectedGroup} options={options} isMulti={false} placeholder={"Select Group"} className="w-50" />}
              <input type="text" className="form-control w-50" placeholder="Search member..." value={search} onChange={handleDTSearch} />
            </div>
            <hr />
            {selectedGroup ? (
              <DataTable
                selectableRows
                onSelectedRowsChange={handleSelectedRows}
                clearSelectedRows={clearRows}
                columns={columns}
                data={showMembers ? filteredData.filter((member) => !groupMembers.some((gm) => gm.user_id == member.id)) : filteredData.filter((member) => groupMembers.some((gm) => gm.user_id == member.id))}
                // data={filteredData.filter((member) => groupMembers.some((gm) => gm.user_id == member.id))}
                progressPending={loader}
                pagination
                highlightOnHover
                pointerOnHover
                paginationPerPage={5}
                paginationRowsPerPageOptions={[5, 10, 15, 20]}
                noDataComponent={!loader && <div className="text-danger">No members found. Please try a different search or add members.</div>}
                // subHeader
                // subHeaderComponent={my search field}
              />
            ) : (
              <p className="text-center text-danger text-capitalize">Please select group</p>
            )}
            <hr />
            <div className="d-flex justify-content-between">
              <div className="d-flex gap-2">
                {auth?.permissions?.generate_group_invite_link && (
                  <>
                    {group?.id || selectedGroup ? (
                      <button
                        className="btn btn-sm btn-c-accent"
                        onClick={() => {
                          setinviteModal(true);
                        }}
                      >
                        Send Invite Link
                      </button>
                    ) : (
                      <button className="btn btn-sm btn-c-accent disabled">Send Invite Link</button>
                    )}
                  </>
                )}
                {auth?.permissions?.generate_group_invite_code && (
                  <>
                    {group?.id || selectedGroup ? (
                      <button
                        className="btn btn-sm btn-c-accent2"
                        onClick={() => {
                          setcodeModal(true);
                        }}
                      >
                        Send Code
                      </button>
                    ) : (
                      <button className="btn btn-sm btn-c-accent2 disabled">Send Code</button>
                    )}
                  </>
                )}
              </div>
              {group?.id || selectedGroup
                ? selectedData?.length > 0 && (
                    <button className="btn btn-sm btn-c-accent" onClick={addToGroup} disabled={selectedData?.length == 0 && true}>
                      Add to Group ({(selectedData && selectedData.length) || 0})
                    </button>
                  )
                : ""}
            </div>
          </div>
        </div>
      </Modal>
      {inviteModal && <SendInvite auth={auth} isOpen={inviteModal} setisOpen={setinviteModal} group={selectedGroup.data} />}
      {codeModal && <SendCode auth={auth} isOpen={codeModal} setisOpen={setcodeModal} group={selectedGroup.data} />}
      {addMemberModal && <Pop_AddMember isopen={addMemberModal} setisopen={setaddMemberModal} group={selectedGroup?.data} />}
      <ToastContainer />
    </div>
  );
};

export default AddMembersToGroup;
