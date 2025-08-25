import React, { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../api";

export default function DashboardAdmin() {
  const [users, setUsers] = useState([]);
  const [userPosts, setUserPosts] = useState({});
  const [expandedUserId, setExpandedUserId] = useState(null);
  const [loadingMap, setLoadingMap] = useState({});
  const [postLoading, setPostLoading] = useState({});
  const token = localStorage.getItem("token");

  useEffect(() => {
    async function fetchUsers() {
      const res = await axios.get(`${API}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    }
    fetchUsers();
  }, [token]);

  const handleShowPosts = async (userId) => {
    if (expandedUserId === userId) {
      setExpandedUserId(null);
      return;
    }
    if (!userPosts[userId]) {
      setLoadingMap((m) => ({ ...m, [userId]: true }));
      const res = await axios.get(`${API}/api/posts?author=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserPosts((prev) => ({ ...prev, [userId]: res.data }));
      setLoadingMap((m) => ({ ...m, [userId]: false }));
    }
    setExpandedUserId(userId);
  };

  const handleBlock = async (userId, doBlock) => {
    await axios.patch(`${API}/api/users/${userId}/${doBlock ? "block" : "unblock"}`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
    // Refetch in-place to ensure always up-to-date
    async function fetchUsers() {
      const res = await axios.get(`${API}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    }
    fetchUsers();
  };

  const handleToggleHide = async (postId, hideValue) => {
    setPostLoading((m) => ({ ...m, [postId]: true }));
    await axios.patch(
      `${API}/api/posts/${postId}/hide`,
      { hidden: hideValue },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const found = Object.entries(userPosts).find(([, posts]) =>
      posts.some((p) => p._id === postId)
    );
    if (found) {
      const userId = found[0];
      const res = await axios.get(`${API}/api/posts?author=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserPosts((prev) => ({ ...prev, [userId]: res.data }));
    }
    setPostLoading((m) => ({ ...m, [postId]: false }));
  };

  const handleDeletePost = async (postId) => {
    setPostLoading((m) => ({ ...m, [postId]: true }));
    await axios.delete(`${API}/api/posts/${postId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const found = Object.entries(userPosts).find(([, posts]) =>
      posts.some((p) => p._id === postId)
    );
    if (found) {
      const userId = found[0];
      const res = await axios.get(`${API}/api/posts?author=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserPosts((prev) => ({ ...prev, [userId]: res.data }));
    }
    setPostLoading((m) => ({ ...m, [postId]: false }));
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-yellow-100 via-pink-100 to-purple-200">
      <main className="flex-grow p-6">
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl p-9 mt-4">
          <h1 className="text-3xl font-extrabold text-purple-700 mb-6 text-center tracking-tight">
            Admin Dashboard
          </h1>
          <h2 className="text-xl font-bold text-purple-900 mb-4">All Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead>
                <tr className="bg-purple-100">
                  <th className="px-3 py-2 rounded-l-xl">Name</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Role</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2 rounded-r-xl">Posts</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <React.Fragment key={u._id}>
                    <tr className="bg-gradient-to-r from-purple-50 to-pink-50 hover:bg-orange-50 transition duration-150">
                      <td className="px-3 py-2 font-semibold flex items-center gap-2">
                        <img
                          src={
                            u.profilePic ||
                            `https://api.dicebear.com/8.x/bottts/svg?seed=${encodeURIComponent(
                              u.name
                            )}`
                          }
                          alt="profile"
                          className="w-8 h-8 rounded-full border-2 border-purple-200 object-cover"
                        />
                        {u.name}
                      </td>
                      <td className="px-3 py-2">{u.email}</td>
                      <td className="px-3 py-2 capitalize">{u.role}</td>
                      <td className="px-3 py-2">
                        {u.blocked ? (
                          <span className="bg-red-200 text-red-700 font-semibold text-xs rounded px-2">
                            Blocked
                          </span>
                        ) : (
                          <span className="bg-green-200 text-green-700 font-semibold text-xs rounded px-2">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => handleBlock(u._id, !u.blocked)}
                          className={`${
                            u.blocked
                              ? "bg-green-600 hover:bg-green-700"
                              : "bg-red-500 hover:bg-red-700"
                          } text-white px-3 py-1 rounded text-xs`}
                        >
                          {u.blocked ? "Unblock" : "Block"}
                        </button>
                      </td>
                      <td className="px-3 py-2">
                        <button
                          className="bg-purple-200 hover:bg-purple-400 text-purple-800 font-semibold px-2 py-1 rounded shadow text-xs"
                          onClick={() => handleShowPosts(u._id)}
                        >
                          {expandedUserId === u._id ? "Hide Posts" : "Show Posts"}
                        </button>
                      </td>
                    </tr>
                    {expandedUserId === u._id && (
                      <tr>
                        <td colSpan={6}>
                          <div className="bg-gray-50 rounded-xl p-3 mt-1 mb-2">
                            {loadingMap[u._id] ? (
                              <div className="italic text-gray-400">Loading posts…</div>
                            ) : userPosts[u._id]?.length > 0 ? (
                              <ul>
                                {userPosts[u._id].map((post) => (
                                  <li
                                    key={post._id}
                                    className="flex items-center justify-between py-2 px-2 border-b border-gray-200 last:border-b-0"
                                  >
                                    <div>
                                      <span className="font-semibold">{post.title}</span>{" "}
                                      <span
                                        className={`text-xs ml-2 px-2 py-0.5 rounded-full font-semibold ${
                                          post.hidden
                                            ? "bg-yellow-100 text-yellow-700"
                                            : "bg-green-100 text-green-700"
                                        }`}
                                      >
                                        {post.hidden ? "Hidden" : "Visible"}
                                      </span>
                                    </div>
                                    <div className="flex gap-2 items-center">
                                      <button
                                        className={`px-2 py-1 rounded ${
                                          post.hidden
                                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                                            : "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                                        } text-xs font-semibold`}
                                        disabled={postLoading[post._id]}
                                        onClick={() =>
                                          handleToggleHide(post._id, !post.hidden)
                                        }
                                      >
                                        {post.hidden ? "Unhide" : "Hide"}
                                      </button>
                                      <button
                                        className="px-2 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200 text-xs font-semibold"
                                        disabled={postLoading[post._id]}
                                        onClick={() => handleDeletePost(post._id)}
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <div className="italic text-gray-400 px-2 py-3">
                                No posts by this user.
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
