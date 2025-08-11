import axios from "axios";
import { api_url } from "../../Data";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export const logout = async (token) => {
  let url = api_url + "/Apilogout";

  try {
    const response = await axios.post(
      url,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (error) {
    console.log(error);
  }

  const allCookies = Cookies.get();
  for (const cookieName in allCookies) {
    Cookies.remove(cookieName);
  }
  window.location.href = "/dashboard";
};

export const toastify = (message, classes, onCloseCallback, timer = 3000) => {
  toast(message, {
    position: "bottom-right",
    autoClose: timer,
    theme: "dark",
    className: classes,
    onClose: onCloseCallback,
  });
};

// Select all image elements
const images = document.querySelectorAll("img");
images.forEach((img) => {
  const imgSrc = img.getAttribute("src");

  // Check if the image exists
  checkIfImageExists(imgSrc, (exists) => {
    if (!exists) {
      // If the image does not exist, set the placeholder image
      img.src = "https://placehold.jp/12/ababab/0d0d0d/300x.png?text=placeholder";
    }
  });
});
function checkIfImageExists(url, callback) {
  const img = new Image();
  img.src = url;

  // Check if the image has already been loaded
  if (img.complete) {
    callback(true);
  } else {
    img.onload = () => callback(true); // Image exists
    img.onerror = () => callback(false); // Image does not exist
  }
}

export const deleteGroup = (groupId, token) => {
  Swal.fire({
    title: "Are you sure you want to delete this group?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Delete",
    confirmButtonColor: "#FF4040",
    showLoaderOnConfirm: true,
    preConfirm: async (login) => {
      let url = api_url + "/groups/delete/" + groupId;
      try {
        const response = await axios.post(
          url,
          {},
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Bearer ${token}`,
            },
          }
        );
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
        window.location.href = "/groups";
      });
    }
  });
};

export const deleteMemberIndividual = (id, token) => {
  Swal.fire({
    title: "Are you sure you want to delete this member?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Delete",
    confirmButtonColor: "#FF4040",
    showLoaderOnConfirm: true,
    preConfirm: async (login) => {
      let url = api_url + "/individual/members/delete/" + id;
      try {
        const response = await axios.delete(
          url,
          {},
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Bearer ${token}`,
            },
          }
        );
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
        window.location.href = "/members";
      });
    }
  });
};
export const deleteMember = (id, token) => {
  Swal.fire({
    title: "Are you sure you want to delete this member?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Delete",
    confirmButtonColor: "#FF4040",
    showLoaderOnConfirm: true,
    preConfirm: async (login) => {
      let url = api_url + "/members/delete/" + id;
      try {
        const response = await axios.post(
          url,
          {},
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Bearer ${token}`,
            },
          }
        );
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
        window.location.href = "/members";
      });
    }
  });
};

export const leaveGroup = (groupId, user_id, token) => {
  Swal.fire({
    title: "Are you sure you want to leave this group?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Leave",
    confirmButtonColor: "#FF4040",
    showLoaderOnConfirm: true,
    preConfirm: async (login) => {
      let url = api_url + "groups/leave/members";
      try {
        const response = await axios.post(
          url,
          {
            group_id: groupId,
            user_id: user_id,
          },
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Bearer ${token}`,
            },
          }
        );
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
        window.location.href = "/groups";
      });
    }
  });
};

export const getGroupMembers = async (id, token) => {
  let url = api_url + `/groups/${id}/members`;
  let result;
  try {
    const response = await axios.get(url, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Bearer ${token}`,
      },
    });
    result = response.data;
  } catch (error) {
    result = error.response.data;
  }
  return result;
};

export const getAllUsers = async (token) => {
  let url = api_url + `/users`;
  try {
    const response = await axios.get(url, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    return error.response.data;
  }
};

let inactivityTime = function () {
  let timeout;

  function resetTimer() {
    clearTimeout(timeout);
    timeout = setTimeout(log_out, 60 * 60 * 1000); // 60 minutes
  }

  function log_out() {
    logout();
  }

  // Listen for user actions to reset the timer
  window.onload = resetTimer;
  document.onmousemove = resetTimer;
  document.onkeypress = resetTimer;
  document.ontouchstart = resetTimer; // For mobile devices

  // Optionally, you can also add other events to reset the timer
  document.onclick = resetTimer;
  document.onscroll = resetTimer;
};

// Initialize the inactivity time tracking
inactivityTime();

// export function formatDate(timestamp) {
//   const date = new Date(timestamp);
//   const options = { year: 'numeric', month: 'long', day: 'numeric' };
//   return new Intl.DateTimeFormat('en-US', options).format(date);
// }

export function formatDate(timestamp) {
  const date = new Date(timestamp);

  // Get individual date components
  const day = String(date.getDate()).padStart(2, "0"); // Ensures 2-digit day
  const month = date.toLocaleString("en-US", { month: "short" }); // Abbreviated month
  const year = date.getFullYear(); // Full year

  // Return the formatted date
  return `${day}-${month}-${year}`;
}

export const getPermissions = async (token, permissions, setPermissions) => {
  let url = `${api_url}/permissions`;
  try {
    const response = await axios.get(url, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Bearer ${token}`,
      },
    });
    const res = response.data;
    const result = res.data.reduce((acc, permission) => {
      acc[permission.name] = permissions.includes(permission.name);
      return acc;
    }, {});
    setPermissions(result);
    Cookies.set("permissions", JSON.stringify(result));
  } catch (error) {}
};
