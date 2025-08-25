import React, { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../api";

import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ResponsiveContainer
} from "recharts";

export default function DashboardUser() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  

  const [profile, setProfile] = useState(user || {});
  const [publishedPosts, setPublishedPosts] = useState([]);
  const [draftPosts, setDraftPosts] = useState([]);
  const [postStats, setPostStats] = useState({ likes: 0, comments: 0 });
  const [analytics, setAnalytics] = useState([
    { day: "Mon", profileViews: 12, postViews: 19 },
    { day: "Tue", profileViews: 18, postViews: 25 },
    { day: "Wed", profileViews: 13, postViews: 20 },
    { day: "Thu", profileViews: 26, postViews: 30 },
    { day: "Fri", profileViews: 14, postViews: 28 },
    { day: "Sat", profileViews: 6, postViews: 12 },
    { day: "Sun", profileViews: 7, postViews: 9 },
  ]);

  useEffect(() => {
    // User info
    axios.get(`${API}/api/users/profile/${user._id}`).then(res => setProfile(res.data));

    // Published posts
    axios.get(`${API}/api/posts?author=${user._id}&status=published`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setPublishedPosts(res.data);
      let totalLikes = 0, totalComments = 0;
      res.data.forEach(p => {
        totalLikes += (p.likes?.length || 0);
        totalComments += (p.comments?.length || 0);
      });
      setPostStats({ likes: totalLikes, comments: totalComments });
    });

    // Drafts
    axios.get(`${API}/api/posts?author=${user._id}&status=draft`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setDraftPosts(res.data);
    });

    // Analytics (fallback dummy if no backend)
    axios.get(`${API}/api/analytics/user/${user._id}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setAnalytics(res.data)).catch(() => {});
  }, [user._id, token]);

  // --- DRAFT HANDLERS ---
  const publishDraft = async (post) => {
    await axios.put(`${API}/api/posts/${post._id}`, { status: "published" }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setDraftPosts(drafts => drafts.filter(d => d._id !== post._id));
    setPublishedPosts(posts => [post, ...posts]); // You may want to re-fetch actual data for freshness
  };

  

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-100 to-indigo-50">
      <main className="flex-grow flex flex-col md:flex-row max-w-7xl mx-auto gap-6 p-6">

        {/* Profile + stats column */}
        <section className="md:w-1/3 flex flex-col gap-6 mt-[5.5em]">
          {/* Profile card as before */}
          <div className="bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center">
            <img
              src={
                profile.profilePic ||
                `https://api.dicebear.com/8.x/bottts/svg?seed=${encodeURIComponent(profile.name || "User")}`
              }
              alt="User avatar"
              className="w-24 h-24 rounded-full border-4 border-purple-100 shadow mb-3 object-cover"
            />
            <div className="text-2xl font-bold text-gray-800">{profile.name}</div>
            <div className="text-md text-gray-500">{profile.email}</div>
            <span className="inline-block mt-2 bg-blue-100 text-blue-700 text-xs py-1 px-3 rounded-full">
              {profile.role ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1) : "User"}
            </span>
            {profile.bio && (
              <div className="my-4 italic text-md text-purple-500 bg-purple-50 rounded px-4 py-2 w-full text-center">
                {profile.bio}
              </div>
            )}

            <div className="flex gap-3 mt-2 justify-center w-full">
              <div className="flex flex-col items-center">
                <span className="font-bold text-lg text-pink-700">
                  {profile.followers ? profile.followers.length : 0}
                </span>
                <span className="text-xs text-pink-600">Followers</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="font-bold text-lg text-green-800">
                  {publishedPosts.length}
                </span>
                <span className="text-xs text-green-700">Posts</span>
              </div>
            </div>
          </div>
          {/* Stats cards */}
          <div className="flex gap-4 overflow-x-auto mx-auto md:w-full pt-3 md:pt-0">
            <div className="bg-white rounded-xl flex flex-col items-center px-5 py-2 shadow min-w-[110px]">
              <div className="text-xs text-gray-500">Published Posts</div>
              <div className="font-bold text-2xl text-blue-700">{publishedPosts.length}</div>
            </div>
            <div className="bg-white rounded-xl flex flex-col items-center px-5 py-2 shadow min-w-[110px]">
              <div className="text-xs text-gray-500">Comments</div>
              <div className="font-bold text-2xl text-green-700">{postStats.comments}</div>
            </div>
            <div className="bg-white rounded-xl flex flex-col items-center px-5 py-2 shadow min-w-[110px]">
              <div className="text-xs text-gray-500">Total Likes</div>
              <div className="font-bold text-2xl text-pink-600">{postStats.likes}</div>
            </div>
          </div>
        </section>

        {/* Main: Greeting + chart + Drafts + Recent Blogs */}
        <section className="flex-1 flex flex-col gap-6">
          {/* Greeting */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div>
              <div className="text-2xl font-bold text-gray-800 mb-2">Welcome Back! 👋</div>
              <div className="text-gray-500 text-md">Good evening, {profile.name?.split(" ")[0] || "User"}</div>
            </div>
            <div className="text-sm text-gray-400 self-end">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
          </div>

          {/* Visitor Graph */}
          <div className="bg-white p-6 rounded-2xl shadow mb-4 flex flex-col items-center">
            <div className="font-semibold text-purple-600 mb-3 text-lg">Visitors This Week</div>
            <div className="w-full h-48">
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={analytics}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <CartesianGrid strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="profileViews" name="Profile Views" stroke="#8b5cf6" strokeWidth={3} dot={{ stroke: "#8b5cf6", strokeWidth: 2, r: 5, fill: "white" }}/>
                  <Line type="monotone" dataKey="postViews" name="Post Views" stroke="#ec4899" strokeWidth={3} dot={{ stroke: "#ec4899", strokeWidth: 2, r: 5, fill: "white" }}/>
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Drafts Section */}
          <div className="bg-white p-6 rounded-2xl shadow mb-4">
            <div className="mb-3 font-bold text-md text-yellow-700 flex items-center gap-2">
              <span>📝</span> Your Drafts
            </div>
            {draftPosts.length === 0 ? (
              <div className="italic text-gray-400 text-center">No draft posts yet.</div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {draftPosts.map(draft => (
                  <li key={draft._id} className="py-2 flex justify-between items-center">
                    <div className="font-medium truncate text-gray-700 max-w-[16ch]">{draft.title}</div>
                    <div className="flex items-center gap-3">
                      <button
                        className="bg-green-500 hover:bg-green-700 text-white rounded px-3 py-1 text-xs"
                        onClick={() => publishDraft(draft)}
                      >
                        Publish Now
                      </button>
                      <span className="text-xs text-gray-400">{draft.updatedAt ? new Date(draft.updatedAt).toLocaleDateString() : ""}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Recent Blogs */}
          <div className="bg-white p-6 rounded-2xl shadow flex-1">
            <div className="flex justify-between items-center mb-4">
              <div className="font-bold text-lg text-purple-700">Recent Blogs</div>
            </div>
            {publishedPosts.length === 0 ? (
              <div className="italic text-gray-400 text-center">No published posts yet.</div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {publishedPosts.slice(0, 5).map(post => (
                  <li key={post._id} className="py-2 flex justify-between items-center">
                    <div className="font-medium truncate text-gray-700">{post.title}</div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-blue-600">
                        💬 {post.comments ? post.comments.length : 0}
                      </span>
                      <span className="text-xs text-pink-600">
                        ❤️ {post.likes ? post.likes.length : 0}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
      
    </div>
  );
}
