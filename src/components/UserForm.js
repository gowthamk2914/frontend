import { useState, useEffect } from "react";
import "../components/assets/styles.css";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";


function UserForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [users, setUsers] = useState([]);
  const [editUser, setEditUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(5);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [video, setVideo] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [previewMedia, setPreviewMedia] = useState(null);

  
  
  
  useEffect(() => {
    setCurrentPage(1);
  }, [search, usersPerPage]);
  

  const exportToExcel = () => {

    // Convert users array to worksheet
    const worksheet = XLSX.utils.json_to_sheet(users);
  
    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
  
    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
  
    // Save file
    const fileData = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });
  
    saveAs(fileData, "users.xlsx");
  };

  
  

  // 🔁 Fetch users from backend
  const fetchUsers = async () => {
    const res = await fetch("http://localhost:8080/users");
    const data = await res.json();
    setUsers(data);
  };

  const deleteUser = async () => {

    await fetch(`http://localhost:8080/delete?id=${deleteId}`, {
      method: "DELETE",
    });
  
    setDeleteId(null);
    fetchUsers();
  };
  
  


  const updateUser = async () => {

    const formData = new FormData();
  
    formData.append("id", editUser.id);
    formData.append("name", editUser.name);
    formData.append("email", editUser.email);
    formData.append("age", editUser.age);
  
    if (editUser.newImage) {
      formData.append("image", editUser.newImage);
    }
  
    if (editUser.newVideo) {        // ✅ ADD
      formData.append("video", editUser.newVideo);
    }
  
    await fetch("http://localhost:8080/update", {
      method: "PUT",
      body: formData,
    });
  
    setEditUser(null);
    fetchUsers();
  };
  

  

  
  

  // 📌 Load users on page load
  useEffect(() => {
    fetchUsers();
  }, []);

  // 📌 Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const formData = new FormData();
  
    formData.append("name", name);
    formData.append("email", email);
    formData.append("age", age);
    formData.append("image", image);
    formData.append("video", video); // ✅ ADD
  
    await fetch("http://localhost:8080/submit", {
      method: "POST",
      body: formData,
    });
  
    setName("");
    setEmail("");
    setAge("");
    setImage(null);
    setVideo(null);
    setImagePreview(null);
    setVideoPreview(null);
    
    fetchUsers();
  };
  
  

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
  );

  const indexOfLastUser = currentPage * usersPerPage;
const indexOfFirstUser = indexOfLastUser - usersPerPage;

const currentUsers = filteredUsers.slice(
  indexOfFirstUser,
  indexOfLastUser
);

const totalPages = Math.ceil(
  filteredUsers.length / usersPerPage
);


  return (
    <div className="dashboard">
      
      <div className="card">
        <h2>Add User</h2>
  
        <form onSubmit={handleSubmit} className="form">
          <div className="form-text-details">
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
  
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
  
          <input
            placeholder="Age"
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            required
          />
</div>

<div className="media-uploads">
{/* IMAGE UPLOAD */}
<div className="file-group">

  <label className="file-label">📷 Upload Image</label>

  {!imagePreview ? (

    <input
      type="file"
      accept="image/*"
      onChange={(e) => {
        const file = e.target.files[0];

        if (file) {
          setImage(file);
          setImagePreview(URL.createObjectURL(file));
        }
      }}
      required
    />

  ) : (

    <div className="preview-box">

      <img
        src={imagePreview}
        alt="preview"
        className="preview-image"
      />

      <button
        type="button"
        className="remove-btn"
        onClick={() => {
          setImage(null);
          setImagePreview(null);
        }}
      >
        ❌ Remove
      </button>

    </div>

  )}

</div>

{/* VIDEO UPLOAD */}
<div className="file-group">

  <label className="file-label">🎬 Upload Video</label>

  {!videoPreview ? (

    <input
      type="file"
      accept="video/*"
      onChange={(e) => {
        const file = e.target.files[0];

        if (file) {
          setVideo(file);
          setVideoPreview(URL.createObjectURL(file));
        }
      }}
      required
    />

  ) : (

    <div className="preview-box">

      <video
        src={videoPreview}
        controls
        className="preview-video"
      />

      <button
        type="button"
        className="remove-btn"
        onClick={() => {
          setVideo(null);
          setVideoPreview(null);
        }}
      >
        ❌ Remove
      </button>

    </div>

  )}

</div>
 </div>

          <button type="submit">Submit</button>
         
        </form>
      </div>

      
      <div className="card">
        <div className="filters-wrapper">
        <h2 className="saved-user-text">Saved Users</h2>
        
        <input
  type="text"
  placeholder="Search by name or email..."
  className="search-box"
  value={search}
  onChange={(e) => setSearch(e.target.value)}
/>


        <div className="table-controls">

  <div>
    Show{" "}
    <select
      value={usersPerPage}
      onChange={(e) => {
        setUsersPerPage(Number(e.target.value));
        setCurrentPage(1); // reset page
      }}
    >
      <option value={5}>5</option>
      <option value={10}>10</option>
      <option value={25}>25</option>
      <option value={50}>50</option>
      <option value={100}>100</option>
    </select>{" "}
    entries
  </div>
  </div>

  <button className="export-btn" onClick={exportToExcel}>
    📥 Export Excel
  </button>

  
</div>

  
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Age</th>
              <th>Photo</th>
              <th>Video</th>
              <th>Actions</th>
              

              

            </tr>
          </thead>

  
          <tbody>
          {currentUsers.map((user) => (


    <tr key={user.id}>
      <td>{user.id}</td>
      <td>{user.name}</td>
      <td>{user.email}</td>
      <td>{user.age}</td>

      <td>
  <div className="table-image-box">
  <img
  src={user.image || "https://via.placeholder.com/60"}
  alt="user"
  onClick={() =>
    setPreviewMedia({
      type: "image",
      src: user.image,
    })
  }
/>

  </div>
</td>


<td>
  {user.video ? (

<video
src={user.video}
width="80"
height="60"
controls
onClick={() =>
  setPreviewMedia({
    type: "video",
    src: user.video,
  })
}
/>


  ) : (
    "No Video"
  )}
</td>




      <td>
  <button
    className="edit-btn"
    onClick={() => setEditUser(user)}
  >
    Edit
  </button>

  <button
  className="delete-btn"
  onClick={() => setDeleteId(user.id)}
>
  Delete
</button>

</td>

    </tr>
  ))}
</tbody>

        </table>


        <div className="pagination">

  <button
    disabled={currentPage === 1}
    onClick={() => setCurrentPage(currentPage - 1)}
  >
    Prev
  </button>

  {[...Array(totalPages)].map((_, index) => (
    <button
      key={index}
      className={
        currentPage === index + 1 ? "active-page" : ""
      }
      onClick={() => setCurrentPage(index + 1)}
    >
      {index + 1}
    </button>
  ))}

  <button
    disabled={currentPage === totalPages}
    onClick={() => setCurrentPage(currentPage + 1)}
  >
    Next
  </button>

</div>



      </div>

      {editUser && (
  <div className="modal-bg">

    <div className="modal">

      <h3>Edit User</h3>

      <input
        value={editUser.name}
        onChange={(e) =>
          setEditUser({ ...editUser, name: e.target.value })
        }
      />

      <input
        value={editUser.email}
        onChange={(e) =>
          setEditUser({ ...editUser, email: e.target.value })
        }
      />

<input
  type="number"
  value={editUser.age}
  onChange={(e) =>
    setEditUser({ ...editUser, age: Number(e.target.value) })
  }
/>

<div className="file-group">

  <label className="file-label">
    📷 Change Image
  </label>

  <input
    type="file"
    accept="image/*"
    onChange={(e) =>
      setEditUser({
        ...editUser,
        newImage: e.target.files[0],
      })
    }
  />

</div>

<div className="file-group">

  <label className="file-label">
    🎬 Change Video
  </label>

  <input
    type="file"
    accept="video/*"
    onChange={(e) =>
      setEditUser({
        ...editUser,
        newVideo: e.target.files[0],
      })
    }
  />

</div>





      <div className="modal-btns">

        <button onClick={updateUser} className="save-btn">
          Save
        </button>

        <button
          onClick={() => setEditUser(null)}
          className="cancel-btn"
        >
          Cancel
        </button>

      </div>

    </div>

  </div>
)}


{deleteId && (
  <div className="modal-bg">

    <div className="modal">

      <h3 className="danger-title">⚠️ Confirm Delete</h3>

      <p>Are you sure you want to delete this user?</p>
      <p>This action cannot be undone.</p>

      <div className="modal-btns">

        <button
          className="cancel-btn"
          onClick={() => setDeleteId(null)}
        >
          Cancel
        </button>

        <button
          className="delete-confirm-btn"
          onClick={deleteUser}
        >
          Delete
        </button>

      </div>

    </div>

  </div>
)}


{/* MEDIA PREVIEW MODAL */}
{previewMedia && (

<div className="modal-bg">

  <div className="media-modal">

    <button
      className="close-preview"
      onClick={() => setPreviewMedia(null)}
    >
      ❌
    </button>

    {previewMedia.type === "image" ? (

      <img
        src={previewMedia.src}
        alt="preview"
        className="big-preview-img"
      />

    ) : (

      <video
        src={previewMedia.src}
        controls
        autoPlay
        className="big-preview-video"
      />

    )}

  </div>

</div>

)}




  
    </div>
  );
  
}

export default UserForm;
