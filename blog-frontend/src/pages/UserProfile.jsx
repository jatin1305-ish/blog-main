import React, { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../api";
import { useParams, useNavigate } from "react-router-dom";

export default function UserProfile() {
  const { userId } = useParams();
  const nav = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    // Fetch the profile info
    axios.get(`${API}/api/users/profile/${userId}`).then(res => setProfile(res.data));
    // Fetch ONLY posts authored by this user
    axios.get(`${API}/api/posts?author=${userId}`).then(res => setPosts(res.data));
  }, [userId]);

  if (!profile)
    return <div className="p-8 text-center">Loading profile...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-violet-100 py-8">
      <div className="max-w-xl mx-auto bg-white shadow-2xl rounded-2xl p-8 flex flex-col items-center">
        <img
          src={
            profile.profilePic ||
            `https://api.dicebear.com/8.x/bottts/svg?seed=${encodeURIComponent(profile.name || "User")}`
          }
          className="w-20 h-20 rounded-full border-4 border-purple-200 mb-2 object-cover"
          alt="avatar"
        />
        <div className="text-2xl font-bold text-purple-800">{profile.name}</div>
        <div className="text-md text-gray-500 mb-1">{profile.email}</div>
        <div className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full mb-2">
          Followers: {profile.followers.length}
        </div>
        {profile.bio && (
          <div className="italic text-purple-500 text-center mb-2">{profile.bio}</div>
        )}

        <button
          className="mt-2 mb-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-6 py-2 rounded-lg shadow hover:scale-105 font-semibold transition"
          onClick={() => nav(-1)}
        >
          ← Back
        </button>

        <hr className="w-full my-2" />

        <div className="font-semibold text-lg mb-2 text-purple-700">
          Published Posts: ({posts.length})
        </div>
        <ul className="w-full">
          {posts.length === 0 && (
            <li className="text-center text-gray-400 italic py-6">
              No posts published yet.
            </li>
          )}
          {posts.map(post => (
            <li
              key={post._id}
              className="py-2 px-2 border-b border-gray-50 flex justify-between items-center"
            >
              <span>{post.title}</span>
              <a
                href={`/post/${post._id}`}
                className="text-blue-600 hover:text-blue-800 underline text-sm"
              >
                View
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
