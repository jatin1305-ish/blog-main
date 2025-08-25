import React, { useState } from "react";
import axios from "axios";
import { API } from "../api";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

// Optionally fetch from backend
const categoriesList = [
  "Technology", "Lifestyle", "Coding", "Travel", "Education", "Other"
];

export default function CreatePost() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("published");
  const [scheduledFor, setScheduledFor] = useState("");
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  // Tag management
  const addTag = (e) => {
    e.preventDefault();
    if (tagInput && !tags.includes(tagInput)) setTags([...tags, tagInput]);
    setTagInput("");
  };
  const removeTag = tag => setTags(tags.filter(t => t !== tag));

  const onImageChange = (e) => {
    if (e.target.files?.[0]) {
      setImage(e.target.files[0]);
      setImageUrl(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let uploadedImageUrl = "";
      if (image) {
        const imgData = new FormData();
        imgData.append("image", image);
        const uploadRes = await axios.post(`${API}/api/upload`, imgData, {
          headers: { "Content-Type": "multipart/form-data", Authorization: `Bearer ${token}` },
        });
        uploadedImageUrl = uploadRes.data?.url;
      }
      await axios.post(`${API}/api/posts`, {
        title,
        content,
        image: uploadedImageUrl,
        tags,
        category,
        status,
        scheduledFor: status === "scheduled" ? scheduledFor : null
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(`Post ${status === "draft" ? "saved as draft" : status === "scheduled" ? "scheduled" : "created"}!`);
      setTitle("");
      setContent("");
      setTags([]);
      setCategory("");
      setImage(null);
      setImageUrl("");
      setScheduledFor("");
      setStatus("published");
    } catch (err) {
      alert("Failed to save post.");
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-yellow-50 flex justify-center items-center py-8">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-10 flex flex-col gap-6"
      >
        <h1 className="text-4xl font-extrabold text-purple-700 mb-2 text-center">Create a New Blog Post</h1>
        <div className="flex items-center gap-6 justify-center">
          <span className="font-semibold text-gray-700 text-lg">Author:</span>
          <span className="bg-purple-50 text-purple-700 py-1 px-4 rounded-full font-bold">
            {user?.name || "Unknown"}
          </span>
        </div>
        <input
          type="text"
          required
          placeholder="Enter blog title"
          className="border border-purple-200 p-4 rounded-lg font-bold text-2xl focus:outline-purple-400"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        {/* Category */}
        <select
          className="border p-3 rounded-md"
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          <option value="">Select Category</option>
          {categoriesList.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        {/* Tags */}
        <div>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map(tag => (
              <span
                key={tag}
                className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs flex items-center"
              >
                {tag}
                <button type="button" className="ml-1 text-xs" onClick={() => removeTag(tag)}>✕</button>
              </span>
            ))}
          </div>
          <form onSubmit={addTag} className="flex gap-2">
            <input
              type="text"
              placeholder="Add tag"
              className="border px-2 py-1 rounded text-sm flex-1"
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
            />
            <button className="bg-purple-300 text-purple-800 rounded px-3 py-1 text-xs" type="submit">Add</button>
          </form>
        </div>

        {/* Cover image */}
        <div className="flex flex-col items-center gap-3">
          <label className="font-semibold text-purple-600">Blog Cover Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={onImageChange}
            className="block w-full text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
          />
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Preview"
              className="h-48 object-cover rounded-xl shadow mt-2"
              style={{ maxWidth: 420, background: "#fdf6fa" }}
            />
          )}
        </div>

        <div>
          <label className="font-semibold text-purple-600 block mb-2">Post Content</label>
          <ReactQuill
            theme="snow"
            value={content}
            onChange={setContent}
            className="bg-purple-50 rounded-xl"
            style={{ minHeight: 180 }}
          />
        </div>

        {/* Status Button Row */}
        <div className="flex gap-3 flex-wrap">
          <button type="button"
            className={`py-2 px-4 rounded ${status === "published" ? "bg-green-500 text-white" : "bg-green-100 text-green-700"}`}
            onClick={() => setStatus("published")}
          >
            Publish Now
          </button>
          <button type="button"
            className={`py-2 px-4 rounded ${status === "draft" ? "bg-gray-700 text-white" : "bg-gray-100 text-gray-800"}`}
            onClick={() => setStatus("draft")}
          >
            Save as Draft
          </button>
          <button type="button"
            className={`py-2 px-4 rounded ${status === "scheduled" ? "bg-purple-600 text-white" : "bg-purple-100 text-purple-700"}`}
            onClick={() => setStatus("scheduled")}
          >
            Schedule
          </button>
          {status === "scheduled" && (
            <input
              type="datetime-local"
              value={scheduledFor}
              className="border p-2 rounded bg-white"
              onChange={e => setScheduledFor(e.target.value)}
              required
            />
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`mt-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-lg font-bold px-8 py-3 rounded-xl shadow transition hover:scale-105 ${submitting ? "opacity-60 cursor-not-allowed" : ""}`}
        >
          {submitting ? "Saving..." : "Submit"}
        </button>
      </form>
    </div>
  );
}
