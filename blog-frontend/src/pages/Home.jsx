import React, { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../api";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [likeLoading, setLikeLoading] = useState("");
  const [commentBoxOpen, setCommentBoxOpen] = useState({});
  const [commentText, setCommentText] = useState({});
  const [editingPost, setEditingPost] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [userData, setUserData] = useState(null);
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const nav = useNavigate();

  useEffect(() => {
    if (token) {
      axios
        .get(`${API}/api/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setUserData(res.data));
    }
  }, [token]);

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line
  }, []);

  const fetchPosts = async () => {
    const res = await axios.get(`${API}/api/posts`);
    setPosts(res.data);
  };

  const handleLike = async (postId) => {
    setLikeLoading(postId);
    await axios.post(`${API}/api/posts/${postId}/like`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchPosts();
    setLikeLoading("");
  };

  const handleComment = async (postId) => {
    const content = commentText[postId];
    if (!content) return;
    await axios.post(`${API}/api/posts/${postId}/comment`, { content }, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchPosts();
    setCommentText((prev) => ({ ...prev, [postId]: "" }));
    setCommentBoxOpen((prev) => ({ ...prev, [postId]: false }));
  };

  const handleDelete = async (postId) => {
    if (window.confirm("Delete this post?")) {
      await axios.delete(`${API}/api/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchPosts();
    }
  };

  const startEdit = (post) => {
    setEditingPost(post);
    setEditTitle(post.title);
    setEditContent(post.content);
  };

  const handleEditSave = async () => {
    try {
      await axios.put(
        `${API}/api/posts/${editingPost._id}`,
        { title: editTitle, content: editContent },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchPosts();
      setEditingPost(null);
      setEditTitle("");
      setEditContent("");
    } catch (err) {
      alert("Failed to update post: " + (err.response?.data?.msg || err.message));
    }
  };

  const handleFollow = async (authorId) => {
    await axios.post(`${API}/api/users/follow/${authorId}`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const res = await axios.get(`${API}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setUserData(res.data);
    fetchPosts();
  };

  const handleUnfollow = async (authorId) => {
    await axios.post(`${API}/api/users/unfollow/${authorId}`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const res = await axios.get(`${API}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setUserData(res.data);
    fetchPosts();
  };

  const getAuthorAvatar = (author) =>
    author?.profilePic ||
    `https://api.dicebear.com/8.x/bottts/svg?seed=${encodeURIComponent(
      author?.name || "User"
    )}`;

  const handleProfileClick = (authorId) => {
    nav(`/profile/${authorId}`);
  };

  const stopBubble = (e) => e.stopPropagation();

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 via-pink-100 to-purple-100">
      <main className="flex-grow p-6">
        <h1 className="text-4xl font-extrabold mb-10 text-center text-purple-700 drop-shadow tracking-tight">
          📝 Latest Blog Posts
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {posts.map((post) => {
            const isAuthor = user && post.author?._id === user._id;
            const amFollowing = userData?.following?.includes(post.author?._id);
            const followersCount = Array.isArray(post.author?.followers)
              ? post.author.followers.length
              : 0;

            return (
              <div
                key={post._id}
                className="bg-white p-7 rounded-3xl shadow-2xl hover:shadow-3xl hover:scale-105 duration-200 transition-all border border-fuchsia-100 flex flex-col justify-between min-h-[350px]"
              >
                {/* Author */}
                <div className="flex items-center mb-3">
                  <span
                    className="flex items-center cursor-pointer group"
                    onClick={() => handleProfileClick(post.author?._id)}
                  >
                    <img
                      src={getAuthorAvatar(post.author)}
                      alt={post.author?.name}
                      className="w-11 h-11 rounded-full object-cover border-2 border-purple-300 group-hover:ring"
                      style={{ background: "#edd3f8" }}
                    />
                    <span className="font-semibold text-gray-700 ml-3 text-lg">
                      {post.author?.name}
                    </span>
                    <span className="ml-3 text-xs bg-blue-100 text-blue-700 rounded-full px-2">
                      {followersCount} followers
                    </span>
                  </span>
                  {!isAuthor && (
                    amFollowing ? (
                      <button
                        className="ml-2 px-3 py-0.5 rounded-full bg-purple-100 text-purple-600 font-semibold text-xs border border-purple-300 hover:bg-purple-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUnfollow(post.author._id);
                        }}
                      >
                        Unfollow
                      </button>
                    ) : (
                      <button
                        className="ml-2 px-3 py-0.5 rounded-full bg-blue-600 text-white font-semibold text-xs hover:bg-blue-700 transition"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFollow(post.author._id);
                        }}
                      >
                        Follow
                      </button>
                    )
                  )}
                </div>
                <h2 className="text-2xl text-purple-800 font-bold mb-2 capitalize tracking-tight">
                  {post.title}
                </h2>
                <div className="flex items-center gap-4 mt-1" onClick={stopBubble}>
                  <button
                    className={`px-3 py-1 rounded-full text-white bg-pink-500 hover:bg-pink-600 shadow flex items-center gap-1 ${
                      likeLoading === post._id ? "opacity-40" : ""
                    }`}
                    disabled={likeLoading === post._id}
                    onClick={() => handleLike(post._id)}
                  >
                    ❤️ {post.likes?.length || 0}
                  </button>
                  <button
                    className="px-3 py-1 text-white bg-blue-500 hover:bg-blue-700 rounded-full"
                    onClick={() =>
                      setCommentBoxOpen((prev) => ({
                        ...prev,
                        [post._id]: !prev[post._id],
                      }))
                    }
                  >
                    💬 Comment
                  </button>
                  {isAuthor && (
                    <>
                      <button
                        className="px-3 py-1 text-white bg-yellow-500 rounded-full"
                        onClick={() => startEdit(post)}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        className="px-3 py-1 text-white bg-red-600 rounded-full"
                        onClick={() => handleDelete(post._id)}
                      >
                        🗑️ Delete
                      </button>
                    </>
                  )}
                </div>
                {commentBoxOpen[post._id] && (
                  <div className="mt-3" onClick={stopBubble}>
                    <input
                      className="border rounded px-2 py-1 w-full mb-2"
                      placeholder="Add a comment..."
                      value={commentText[post._id] || ""}
                      onChange={(e) =>
                        setCommentText((prev) => ({
                          ...prev,
                          [post._id]: e.target.value,
                        }))
                      }
                    />
                    <button
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1 rounded"
                      onClick={() => handleComment(post._id)}
                    >
                      Post
                    </button>
                  </div>
                )}
                {Array.isArray(post.comments) && post.comments.length > 0 && (
                  <div className="mt-4" onClick={stopBubble}>
                    <div className="font-bold mb-1 text-purple-700">Comments:</div>
                    <ul className="text-sm pl-4">
                      {post.comments.map((c, i) => (
                        <li key={i} className="mb-1">
                          <span className="font-semibold">
                            {c.user?.name || "User"}:
                          </span>{" "}
                          {c.content}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <button
                  className="mt-6 bg-gradient-to-r from-purple-700 to-pink-600 hover:from-pink-700 hover:to-purple-700 text-white font-semibold py-2 px-4 rounded transition block w-full shadow"
                  onClick={() => nav(`/post/${post._id}`)}
                >
                  View Full Blog
                </button>
              </div>
            );
          })}
        </div>
      </main>

      {/* Edit Modal */}
      {editingPost && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center">
          <div className="bg-white p-8 rounded shadow-2xl w-[400px]">
            <h2 className="text-2xl font-bold mb-4">Edit Post</h2>
            <input
              className="w-full border mb-3 p-2 rounded"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Title"
            />
            <textarea
              className="w-full border mb-4 p-2 rounded"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={5}
              placeholder="Content"
            />
            <div className="flex gap-2 justify-end">
              <button
                className="bg-green-600 text-white px-4 py-1 rounded"
                onClick={handleEditSave}
              >
                Save
              </button>
              <button
                className="bg-gray-400 text-white px-4 py-1 rounded"
                onClick={() => setEditingPost(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
