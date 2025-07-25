import React, { useEffect, useState } from "react";
import Modal from "react-responsive-modal";
import { api_url } from "../../../../Data";
import axios from "axios";
import { getAllUsers, toastify } from "../../../../assets/js/custom";
import { ToastContainer } from "react-toastify";

const SendCode = ({ auth, isOpen, setisOpen, group }) => {
  const [emails, setEmails] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [btnDisabled, setbtnDisabled] = useState(false);
  const [users, setusers] = useState([]);
  const [userEmails, setuserEmails] = useState([]);
  const [error, seterror] = useState("");

  const fetchUsers = async () => {
    let users = await getAllUsers(auth.token);
    if (users.success) {
      let userEmails = users.data.map((i) => i.email);
      setuserEmails(userEmails);
      setusers(users.data);
    }
  };
  useEffect(() => {
    fetchUsers();
  }, []);

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" || e.key === "," || e.key === "Tab" || e.code == "Space") {
      e.preventDefault(); // Prevent default behavior of Enter key
      addEmail();
    }
  };

  const addEmail = () => {
    const trimmedEmail = inputValue.trim();
    seterror("");

    // let orgUsers = userEmails.filter(i=>i.)
    // Simple email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (trimmedEmail && emailRegex.test(trimmedEmail)) {
      if (!userEmails.includes(trimmedEmail)) {
        seterror("This email does not exist in Work around.");
        return;
      }
      let orgMembers = users.filter((i) => i.organization_id == auth.organization.id);
      if (orgMembers.some((i) => i.email == trimmedEmail)) {
        seterror("This user already exists in this organization.");
        return;
      }

      if (!emails.includes(trimmedEmail)) {
        setEmails([...emails, trimmedEmail]);
      } else {
        seterror("This email is already in the list."); // Optional: Alert for duplicates
      }
      setInputValue("");
    }
  };

  const removeEmail = (emailToRemove) => {
    setEmails(emails.filter((email) => email !== emailToRemove));
  };

  const sendEmails = async () => {
    setbtnDisabled(true);
    let url = api_url + `/groups/code/${group.id}/send`;
    try {
      const response = await axios.post(
        url,
        { emails: emails },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (response.data.success) {
        toastify(
          "Invite link has been sent successfully",
          "bg-success",
          () => {
            window.location.reload();
          },
          200
        );
      }
    } catch (error) {}
    setbtnDisabled(false);
  };
  return (
    <div>
      <Modal
        open={isOpen}
        onClose={() => {
          setisOpen(false);
          setEmails("");
        }}
        center
        classNames={{ overlay: "", modal: "col-md-4 border-radius-10" }}
      >
        <div className="card border-0">
          <h6>Enter Emails</h6>
          <input type="email" className="form-control my-2 fs-12" value={inputValue} onChange={handleInputChange} onKeyDown={handleKeyPress} placeholder="Enter emails" />
          <div className="email-labels mb-2">
            {emails &&
              emails.map((email, index) => (
                <span key={index} className="badge text-dark border border-c-accent fw-light me-1 fs-12" style={{ cursor: "pointer" }} onClick={() => removeEmail(email)}>
                  {email} <span className="ms-2">&times;</span>
                </span>
              ))}
          </div>
          <div className="text-center">
            <p className="fs-12 text-muted">Enter email and press comma, tab, or enter</p>
            {error && <div className="text-danger small mb-2">{error}</div>}
            <button onClick={sendEmails} className={`btn btn-c-primary ${btnDisabled ? "disabled" : ""}`} disabled={emails?.length == 0 && true}>
              Send Code
            </button>
          </div>
        </div>
      </Modal>
      <ToastContainer />
    </div>
  );
};

export default SendCode;
