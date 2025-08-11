import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import DynamicStyles from "../../../partials/DynamicStyles";
import Swal from "sweetalert2";
import { deleteGroup, formatDate, leaveGroup } from "../../../../assets/js/custom";
import { api_url, base_url } from "../../../../Data";
import axios from "axios";
import MapWithMarkers from "../../partials/MapWithMarkers";
import Button from "../../../partials/Button";

const MemberDetailIndividual = ({ title, }) => {
  const { setchildTitle, auth } = useOutletContext();
  const [group, setgroup] = useState();
  const [loader, setloader] = useState(false);
  const [markers, setmarkers] = useState([]);
  const [showComments, setshowComments] = useState(false);
  const [showNotes, setshowNotes] = useState(false);
  const [showHazards, setshowHazards] = useState(false);
  const [showMedia, setshowMedia] = useState(false);
  const [hazards, sethazards] = useState([]);
  const [commentAdd, setcommentAdd] = useState(false);
  const [mediaAdd, setmediaAdd] = useState(false);
  const [commentData, setcommentData] = useState({ type: 2, text: "", message: "" });
  const initializeMedia = {
    file: "",
    type: "Upload File",
    icon: "fa-cloud-arrow-up",
  };
  const [media, setmedia] = useState(initializeMedia);

  const [uploadError, setuploadError] = useState("");
  const [btnLoader, setbtnLoader] = useState(false);
  const getState = useLocation().state || "";
  const member=getState?.member||auth?.user||{}
  const navigate = useNavigate();
  console.log("route---------------",member)

  useEffect(() => {
    setchildTitle(title);
  }, [setchildTitle]);

  useEffect(() => {
    // if (getState.group) {
    //   setgroup(getState.group);
    // } else {
    //   navigate("/groups");
    // }
    getMarkersByGroupId(getState?.group?.id);
    getHazards();
  }, []);
  DynamicStyles();

  const getMarkersByGroupId = async (group_id) => {
    const url = api_url + `/group/markers/list`;
    try {
      const response = await axios.post(
        url,
        { group_id: group_id },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      const res = response.data;
      if (res.success) {
        setmarkers(res.data?.reverse());
      }
    } catch (error) {}
  };
  const getHazards = async () => {
    const url = api_url + `/hazards-list`;
    try {
      const response = await axios.get(url, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${auth.token}`,
        },
      });
      const res = response.data;
      if (res.success) {
        sethazards(res.data);
      }
    } catch (error) {}
  };

  const saveComment = async (markerId) => {
    const url = api_url + "/saveoption";
    try {
      const data = {
        user_id: auth?.user?.id,
        marker_id: markerId,
        option: commentData.type,
        [commentData.type == 4 ? "note" : "comment"]: commentData.text,
      };

      const response = await axios.post(url, data, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${auth.token}`,
        },
      });
      const res = response.data;
      if (res.success) {
        setcommentData({ ...commentData, message: res.message });
        getMarkersByGroupId(getState?.group?.id);
        setshowComments(false);
        setshowHazards(false);
        setshowNotes(false);
        commentData.type == 2 ? setshowComments(markerId) : setshowNotes(markerId);
        setTimeout(() => {
          setcommentAdd(false);
          setcommentData({ type: 2, text: "", message: "" });
        }, 2000);
      }
    } catch (error) {}
  };

  // function downloadImage(url) {
  //   const proxyUrl = base_url + "/proxy-image?url=" + encodeURIComponent(url);

  //   fetch(proxyUrl)
  //     .then((response) => response.blob())
  //     .then((blob) => {
  //       const url = URL.createObjectURL(blob);
  //       const anchor = document.createElement("a");
  //       anchor.href = url;
  //       anchor.download = "downloaded-image.png";
  //       document.body.appendChild(anchor);
  //       anchor.click();
  //       document.body.removeChild(anchor);
  //       URL.revokeObjectURL(url);
  //     })
  //     .catch((error) => console.error("Image download failed:", error));
  // }

  function downloadImage(url) {
    const proxyUrl = base_url + "/proxy-image?url=" + encodeURIComponent(url);

    fetch(proxyUrl)
      .then((response) => response.blob())
      .then((blob) => {
        // Extract file extension from URL
        const urlObj = new URL(url);
        const pathname = urlObj.pathname;
        let extension = pathname.split(".").pop().toLowerCase();
        const name = pathname.split("/").pop().split(".").slice(0, -1).join(".");

        // Default to "file" if no extension found
        if (!extension || extension.length > 5) {
          extension = "file";
        }

        // Create a unique filename
        const filename = `${name}.${extension}`;

        // Create download link
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(objectUrl);
      })
      .catch((error) => console.error("File download failed:", error));
  }

  const uploadMedia = async (markerId) => {
    const url = api_url + "/upload/marker/img";

    setbtnLoader(true);
    try {
      console.log(media.file);

      const formData = new FormData();
      formData.append("user_id", auth?.user?.id);
      formData.append("marker_id", markerId);
      formData.append("img[]", media.file);

      const response = await axios.post(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${auth.token}`,
        },
      });
      const res = response.data;
      if (res.success) {
        getMarkersByGroupId(getState?.group?.id);
        setshowComments(false);
        setshowHazards(false);
        setshowNotes(false);
        setshowMedia(markerId);
        setmediaAdd(false);
        setbtnLoader(false);
        setmedia(initializeMedia);
        document.getElementById("mediaFile").value = "";
      }
    } catch (error) {
      setuploadError("Something went wrong with this file, Please try again later.");
      setbtnLoader(false);
      setmedia(initializeMedia);
      document.getElementById("mediaFile").value = "";
    }
  };

  const deleteMedia = (id) => {
    Swal.fire({
      title: "Are you sure you want to delete this media?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#FF4040",
      showLoaderOnConfirm: true,
      preConfirm: async (login) => {
        let url = api_url + "/delete/marker/img/" + id;
        try {
          const response = await axios.delete(url, {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Bearer ${auth.token}`,
            },
          });
          return response.data.success;
        } catch (error) {
          Swal.showValidationMessage(`
            Request failed: ${error.response?.data?.message}
          `);
        }
      },
      allowOutsideClick: () => !Swal.isLoading(),
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: `Deleted`,
          icon: "success",
        }).then(() => {
          getMarkersByGroupId(getState?.group?.id);
        });
      }
    });
  };

  return (
    <div>
      <div className="wrap">
        <div className="position-relative bg-c-gradient1 groupBanner image-wrap border-radius-10 w-100 border overflow-hidden border-dark shadow banner" style={{ height: "250px" }}>
          <img src={ "/assets/media/avatar.webp"} alt="banner" className="img-fluid w-100 h-100 object-fit-cover c-opacity-[0.2]" />
          <div className="row align-items-center position-absolute start-50 top-50 translate-middle col-8">
            <div className="col-md-3">
              <div className="profile-wrap aspect-ratio-1 border border-white border-radius-10 overflow-hidden border-3">
                <img src={(member && member?.image) || "/assets/media/avatar.webp"} className="w-100 h-100 object-fit-cover" alt="avatar" />
              </div>
            </div>
            <div className="col-md-9">
              <div className="text-dark">
                <h5 className="fw-bold">{(member && member?.name) || ""}</h5>
                <p className="fs-14 m-0">{(member && member?.email) || ""}</p>
              </div>
            </div>
          </div>
          {/* <div className="position-absolute end-0 top-0 mt-2 me-2 animate__animated animate__zoomIn">
            {auth.user?.is_admin ? (
              <button
                className="btn btn-light btn-sm fs-12"
                type="button"
                onClick={() => {
                  navigate("/group/edit", { state: { group } });
                }}
              >
                Manage Group
              </button>
            ) : (
              <button
                className="btn btn-light btn-sm fs-12"
                type="button"
                onClick={() => {
                  leaveGroup(group.id, auth.user?.id, auth.token);
                }}
              >
                Leave Group
              </button>
            )}
          </div> */}
        </div>
      </div>
      <div className="posts-wrap">
        <div className="container my-5">
          {markers
            .filter((i) => i.status == 1)
            .map((marker, index) => {
              return (
                <div className="row mb-4 shadow" key={index}>
                  <div className="col-md-2">
                    {marker.icon ? (
                      // <a href={marker.icon} target="_blank" download>
                      <img
                        src={marker.icon}
                        alt="icon"
                        className="img-fluid h-100 object-fit-contain cursor-pointer"
                        onClick={() => {
                          downloadImage(marker.icon);
                        }}
                      />
                    ) : (
                      // </a>
                      <img src="https://placehold.co/360x720?text=Icon\nPlaceholder" className="img-fluid" />
                    )}
                  </div>
                  <div className="col-md-6 p-0 position-relative">
                    <MapWithMarkers lon={marker.long} lat={marker.lat} text={marker.marker_title} description={marker.description} />
                    {/* <button className="position-absolute btn btn-c-accent bottom-0 end-0 m-3 z-index-max">Center Marker</button> */}
                    <div className={`card ${showComments == marker.id ? "col-5" : "w-0px"} h-100 top-0 end-0 position-absolute z-index-max overflow-hidden c-opacity-[0.8]`} style={{ transition: "0.3s" }}>
                      <div className="p-2 showScroll">
                        <h6 className="border-bottom mb-2 pb-1 ">Comments</h6>
                        <ul className="list-group commentsUl">
                          {marker?.comments?.map((i, index) => {
                            return (
                              <li key={index} className="list-group-item mb-2 shadow border-radius-10">
                                <p className="fw-semibold fs-12 text-c-primary m-0">Posted by: {i?.user?.name}</p>
                                <p className="m-0 small">{i.comment}</p>
                                <p className="m-0 fs-12">{formatDate(i.updated_at)}</p>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                    <div className={`card ${showHazards == marker.id ? "col-5" : "w-0px"} h-100 top-0 end-0 position-absolute z-index-max overflow-hidden c-opacity-[0.8]`} style={{ transition: "0.3s" }}>
                      <div className="p-2 showScroll">
                        <h6 className="border-bottom mb-2 pb-1 ">Hazards</h6>
                        <ul className="list-group commentsUl">
                          {hazards?.map((i, index) => {
                            return (
                              <li key={index} className="list-group-item d-flex align-items-center gap-2 fs-12">
                                <span className="w-20px">{marker?.hazards.some((a) => a.hazards_id == i.id) ? <i className="fa-solid fa-check text-success fs-6"></i> : <i className="fa-solid fa-xmark text-danger fs-6"></i>}</span>
                                <span>
                                  <img src={i.icon} className="img-fluid w-20px" alt="" />
                                </span>
                                {i.name}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                    <div className={`card ${showNotes == marker.id ? "col-5" : "w-0px"} h-100 top-0 end-0 position-absolute z-index-max overflow-hidden c-opacity-[0.8]`} style={{ transition: "0.3s" }}>
                      <div className="p-2 showScroll">
                        <h6 className="border-bottom mb-2 pb-1 ">Notes</h6>
                        <ul className="list-group commentsUl">
                          {marker?.note?.map((i, index) => {
                            return (
                              <li key={index} className="list-group-item mb-2 shadow border-radius-10">
                                <p className="fw-semibold fs-12 text-c-primary m-0">{i?.note}</p>
                                <p className="m-0 fs-12">{formatDate(i.updated_at)}</p>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                    <div className={`card ${showMedia == marker.id ? "col-5" : "w-0px"} h-100 top-0 end-0 position-absolute z-index-max overflow-hidden c-opacity-[0.8]`} style={{ transition: "0.3s" }}>
                      <div className="p-2 showScroll">
                        <h6 className="border-bottom mb-2 pb-1 ">Media</h6>
                        <ul className="list-group commentsUl">
                          {marker?.images?.map((i, index) => {
                            return (
                              <li key={index} className="list-group-item mb-2 shadow border-radius-10 position-relative" hov="">
                                {(auth?.user?.is_admin == 1 || i.user_id == auth?.user?.id) && (
                                  <span
                                    className="position-absolute end-0 top-0 m-1 me-2 text-danger fs-12 cursor-pointer"
                                    onClick={() => {
                                      deleteMedia(i.id);
                                    }}
                                    item=""
                                  >
                                    <i className="fa-solid fa-trash-can"></i>
                                  </span>
                                )}
                                <p className="fs-12 text-c-primary m-0">
                                  {i?.user?.name?.split(" ")[0]} posted an <span className="fw-bold text-dark">{i?.img.endsWith(".xlsx") ? "Excel File" : i?.img.endsWith(".pdf") ? "PDF File" : "Image"}</span>
                                </p>
                                <div className="d-flex justify-content-between align-items-center gap-2">
                                  <span
                                    className="border border-dark px-2 fs-12 cursor-pointer"
                                    onClick={() => {
                                      downloadImage(base_url + "/" + i?.img);
                                    }}
                                  >
                                    Download
                                  </span>
                                  <p className="m-0 fs-12">{formatDate(i.updated_at)}</p>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 card">
                    <div className="p-3">
                      <h4 className="m-0">{marker.marker_title ? marker.marker_title : "Marker title not set"}</h4>
                      <p>Posted by: {marker?.user?.name}</p>
                      <hr />
                      <div className="row m-0 mb-3">
                        {marker.todo?.length > 0 && (
                          <div className="col-md-12 ps-0">
                            <div className="todo-wrap">
                              <h6 className="m-0">Todo:</h6>
                              <ul className="fs-12 list-group">
                                {marker.todo.map((i, index) => {
                                  return (
                                    <li key={index} className="list-group-item">
                                      {i.name}
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                      {/* {marker?.note?.length > 0 && (
                        <div className="note-wrap">
                          <h6 className="m-0">Note:</h6>
                          <p className="small">{marker?.note[0]?.note}</p>
                        </div>
                      )} */}
                      <div className="row">
                        {marker?.comments?.length > 0 && (
                          <div className="col-md-6 mb-2">
                            <button
                              className="btn btn-sm fs-12 px-1 w-100 btn-c-primary"
                              type="button"
                              onClick={() => {
                                setshowNotes(false);
                                setshowHazards(false);
                                setshowMedia(false);
                                setshowComments(showComments ? false : marker.id);
                              }}
                            >
                              {showComments == marker.id ? "Hide Comments" : "Show Comments"}
                            </button>
                          </div>
                        )}
                        {marker?.note?.length > 0 && (
                          <div className="col-md-6 mb-2">
                            <button
                              className="btn btn-sm fs-12 px-1 w-100 btn-c-accent2"
                              type="button"
                              onClick={() => {
                                setshowComments(false);
                                setshowHazards(false);
                                setshowMedia(false);
                                setshowNotes(showNotes ? false : marker.id);
                              }}
                            >
                              {showNotes == marker.id ? "Hide Notes" : "Show Notes"}
                            </button>
                          </div>
                        )}
                        {marker?.hazards?.length > 0 && (
                          <div className="col-md-6 mb-2">
                            <button
                              className="btn fs-12 px-1 w-100 btn-sm btn-c-accent"
                              type="button"
                              onClick={() => {
                                setshowComments(false);
                                setshowNotes(false);
                                setshowMedia(false);
                                setshowHazards(showHazards ? false : marker.id);
                              }}
                            >
                              {showHazards == marker.id ? "Hide Hazards" : "Show Hazards"}
                            </button>
                          </div>
                        )}
                        {marker?.images?.length > 0 && (
                          <div className="col-md-6 mb-2">
                            <button
                              className="btn fs-12 px-1 w-100 btn-sm btn-c-secondary"
                              type="button"
                              onClick={() => {
                                setshowComments(false);
                                setshowNotes(false);
                                setshowHazards(false);
                                setshowMedia(showMedia ? false : marker.id);
                              }}
                            >
                              {showMedia == marker.id ? "Hide Media" : "Show Media"}
                            </button>
                          </div>
                        )}
                        <div className="col-12 mb-2">
                          <button
                            className="btn fs-12 btn-c-outline-accent2 btn-sm w-100"
                            onClick={() => {
                              setcommentAdd(commentAdd ? false : marker.id);
                            }}
                          >
                            Add Comment/Note
                          </button>
                          {commentAdd == marker.id && (
                            <div className="wrap mt-2">
                              <select className="form-select form-select-sm" defaultValue={commentData.type} onChange={(e) => setcommentData({ ...commentData, type: e.target.value })} id="">
                                <option value={2}>Comment</option>
                                <option value={4}>Note</option>
                              </select>
                              <textarea className="form-control my-2" placeholder="Write here." value={commentData.text} onChange={(e) => setcommentData({ ...commentData, text: e.target.value })}></textarea>
                              <div className="text-center">
                                {commentData.message && <p className="text-success m-0">{commentData.message}</p>}
                                <button
                                  className="btn btn-c-primary btn-sm"
                                  type="button"
                                  onClick={() => {
                                    saveComment(marker.id);
                                  }}
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="col-12 mb-2">
                          <button
                            className="btn fs-12 btn-c-outline-accent2 btn-sm w-100"
                            onClick={() => {
                              setmediaAdd(mediaAdd ? false : marker.id);
                            }}
                          >
                            Add Media
                          </button>
                          {mediaAdd == marker.id && (
                            <div className="wrap mt-2">
                              <label htmlFor="mediaFile" uploadtext={"Upload Media"} className="image-wrap border-radius-10 w-100 overflow-hidden border border-c-primary shadow align-content-center text-center fs-1" style={{ height: "100px" }}>
                                <div className="wrap lh-1">
                                  <i className={`fa-solid ${media.icon} text-c-primary`}></i>
                                  <p className="fs-12 p-0 m-0 mt-1">{media.type}</p>
                                </div>
                                <input
                                  type="file"
                                  accept=".jpg,.jpeg,.png,.pdf,.xlsx"
                                  id="mediaFile"
                                  hidden
                                  onChange={(event) => {
                                    const file = event.target.files[0];
                                    if (file) {
                                      setuploadError("");
                                      const allowedExtensions = ["jpg", "jpeg", "png", "pdf", "xlsx"];
                                      const fileExtension = file.name.split(".").pop().toLowerCase();

                                      if (!allowedExtensions.includes(fileExtension)) {
                                        setuploadError("Invalid file type! Please select a valid file.");
                                        event.target.value = ""; // Reset input field
                                        return;
                                      }
                                      if (fileExtension == "jpg" || fileExtension == "jpeg" || fileExtension == "png") {
                                        setmedia({ file, type: "Image Uploaded", icon: "fa-image" });
                                      }
                                      if (fileExtension == "pdf") {
                                        setmedia({ file, type: "PDF Uploaded", icon: "fa-file-pdf" });
                                      }
                                      if (fileExtension == "xlsx") {
                                        setmedia({ file, type: "Excel Uploaded", icon: "fa-file-excel" });
                                      }
                                    }
                                  }}
                                />
                              </label>
                              <div className="text-center">
                                {uploadError && <p className="text-danger m-0 fs-12">{uploadError}</p>}
                                {/* <button
                                  className="btn btn-c-primary btn-sm"
                                  type="button"
                                  onClick={() => {
                                    uploadMedia(marker.id);
                                  }}
                                >
                                  Save
                                </button> */}
                                {media.file && (
                                  <Button
                                    text={"Save"}
                                    classes={"btn btn-c-primary btn-sm"}
                                    onClick={() => {
                                      uploadMedia(marker.id);
                                    }}
                                    btnLoader={btnLoader}
                                  />
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div></div>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default MemberDetailIndividual;
