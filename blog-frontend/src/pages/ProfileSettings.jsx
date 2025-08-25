import React, { useRef, useState } from "react";
import axios from "axios";
import { API } from "../api";


export default function ProfileSettings() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const imageRef = useRef();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [profilePic, setProfilePic] = useState(user?.profilePic || "");
  const [previewImage, setPreviewImage] = useState("");
  const [notification, setNotification] = useState(user?.notification ?? true);
  const [bio, setBio] = useState(user?.bio || "");
  const [showFollowers, setShowFollowers] = useState(false);
  const [loading, setLoading] = useState(false);

  const followers = user?.followers || [];

  const defaultAvatar = `https://api.dicebear.com/8.x/bottts/svg?seed=${encodeURIComponent(name || "User")}`;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreviewImage(URL.createObjectURL(file));
    setProfilePic(file);
  };

  const handleEmailCopy = () => {
    navigator.clipboard.writeText(email);
    alert("Email copied!");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    let uploadedImageUrl = typeof profilePic === "string" ? profilePic : "";

    try {
      if (profilePic && typeof profilePic !== "string") {
        const formData = new FormData();
        formData.append("image", profilePic);
        const res = await axios.post(`${API}/api/upload`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        });
        uploadedImageUrl = res.data.url;
      }

      const body = {
        name,
        email,
        profilePic: uploadedImageUrl,
        notification,
        bio,
      };

      const updateRes = await axios.put(`${API}/api/users/profile`, body, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const updatedUser = { ...user, ...updateRes.data };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      alert("Profile updated!");
      setPreviewImage("");
    } catch (error) {
      alert("Update failed. Try again!");
    }

    setLoading(false);
  };

  const avatarUrl =
    previewImage ||
    (typeof profilePic === "string" && profilePic) ||
    defaultAvatar;

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-yellow-50">
      <main className="flex-grow flex justify-center items-center pt-8 px-4">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 flex flex-col gap-6"
        >
          <h2 className="text-3xl font-bold text-center text-purple-700">Profile Settings</h2>

          <div className="flex flex-col items-center gap-2">
            <img
              src={avatarUrl}
              className="w-28 h-28 rounded-full object-cover shadow-md border-4 border-purple-100"
              alt="profile"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = defaultAvatar;
              }}
            />
            <button
              type="button"
              onClick={() => imageRef.current.click()}
              className="bg-purple-500 text-white px-3 py-1 rounded hover:bg-purple-600"
            >
              {profilePic && typeof profilePic !== "string"
                ? "Change Photo"
                : "Add Photo"}
            </button>
            <input
              type="file"
              accept="image/*"
              ref={imageRef}
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <input
            type="text"
            className="border rounded p-3 text-lg"
            placeholder="Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <div className="flex items-center gap-2">
            <input
              type="email"
              className="border rounded flex-1 p-3 text-lg"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
            />
            <button
              type="button"
              onClick={handleEmailCopy}
              className="bg-gray-100 px-2 py-0.5 rounded text-sm text-purple-600 hover:bg-purple-100"
              title="Copy Email"
            >
              Copy
            </button>
          </div>

          {/* Followers */}
          <div className="flex flex-col items-center gap-1 my-3">
            <span className="bg-pink-100 text-pink-700 rounded-full px-4 py-1 font-semibold text-md">
              Followers: {followers.length}
            </span>
            {followers.length > 0 && (
              <button
                className="text-xs text-purple-500 underline mt-1"
                type="button"
                onClick={() => setShowFollowers((prev) => !prev)}
              >
                {showFollowers ? "Hide Followers" : "Show Followers"}
              </button>
            )}
            {showFollowers && (
              <ul className="mt-2 max-h-32 overflow-y-auto text-xs text-gray-700 w-full border-t pt-2">
                {followers.map((f) => (
                  <li key={f._id || f} className="py-1 border-b border-purple-50">
                    {typeof f === "object" ? f.name : f}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <textarea
            rows={2}
            placeholder="Bio / About you"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="border p-3 rounded text-sm"
          />

          <label className="flex items-center gap-2 text-sm text-gray-800">
            <input
              type="checkbox"
              checked={notification}
              onChange={() => setNotification(!notification)}
              className="mr-2"
            />
            Enable email notifications
          </label>

          <button
            type="submit"
            className={`bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold px-6 py-3 rounded-xl shadow hover:scale-105 ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </main>
      
    </div>
  );
}
