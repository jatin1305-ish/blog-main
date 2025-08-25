import React, { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../api";
import { useParams, useNavigate } from "react-router-dom";

export default function ViewPost() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const nav = useNavigate();

  // Utility: strip all HTML tags
  function stripHtmlTags(html = "") {
    return html.replace(/<[^>]+>/g, "").trim();
  }

  // Avatar (with DiceBear fallback)
  const getAuthorAvatar = (author) =>
    author?.profilePic
      || `https://api.dicebear.com/8.x/bottts/svg?seed=${encodeURIComponent(author?.name || "User")}`;

  useEffect(() => {
    axios.get(`${API}/api/posts`).then((res) => {
      const found = res.data.find((p) => p._id === id);
      if (found) setPost(found);
      else nav("/home");
    });
  }, [id, nav]);

  if (!post)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100">
        <span className="text-purple-700 font-bold text-xl">Loading...</span>
      </div>
    );

  // Followers count for author
  const followersCount = Array.isArray(post.author?.followers)
    ? post.author.followers.length
    : 0;

  // Author profile navigation
  const handleProfileClick = () => {
    nav(`/profile/${post.author?._id}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-purple-200 via-pink-100 to-yellow-100 px-4 py-10">
      <div className="bg-white/80 backdrop-blur-lg border border-purple-200 shadow-2xl rounded-3xl max-w-2xl w-full p-10 md:p-14 animate-fade-in">
        <h1 className="text-4xl font-extrabold text-center text-purple-700 mb-6 drop-shadow">
          {post.title}
        </h1>
        {post.image && (
          <img
            src={post.image}
            alt="Blog Cover"
            className="w-full max-h-80 rounded-2xl mb-6 object-cover shadow-lg"
            style={{ background: "#fdf6fa" }}
          />
        )}
        {/* Author row: avatar, name, followers */}
        <div className="flex items-center justify-between mb-4">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={handleProfileClick}
            title="View Profile"
          >
            <img
              src={getAuthorAvatar(post.author)}
              alt={post.author?.name}
              className="w-11 h-11 rounded-full border-2 border-purple-300 object-cover"
              style={{ background: "#edd3f8" }}
            />
            <div>
              <div className="font-bold text-purple-700">{post.author?.name}</div>
              <span className="text-xs bg-blue-100 text-blue-700 rounded-full px-2">
                {followersCount} followers
              </span>
            </div>
          </div>
          <span className="text-xs bg-gradient-to-r from-pink-400 to-purple-400 text-white px-3 py-1 rounded shadow-sm">
            {new Date(post.createdAt).toLocaleString()}
          </span>
        </div>
        <div
          className="prose prose-lg max-w-none text-gray-900 mb-6"
          style={{ whiteSpace: "pre-wrap" }}
        >
          {stripHtmlTags(post.content)}
        </div>
        <div className="flex gap-4 justify-between mt-8">
          <div className="flex gap-4 items-center">
            <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-pink-100 text-pink-600 font-semibold">
              ❤️ {post.likes?.length || 0} Likes
            </span>
            <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-600 font-semibold">
              💬 {Array.isArray(post.comments) ? post.comments.length : 0} Comments
            </span>
          </div>
          <button
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-lg shadow-md hover:scale-105 font-semibold transition"
            onClick={() => nav(-1)}
          >
            ← Back
          </button>
        </div>
        {Array.isArray(post.comments) && post.comments.length > 0 && (
          <div className="mt-8">
            <div className="text-lg font-bold text-purple-600 mb-2">Comments:</div>
            <ul className="pl-4 text-gray-800">
              {post.comments.map((c, i) => (
                <li key={i} className="mb-2">
                  <span className="font-semibold text-blue-800">
                    {c.user?.name || "User"}:
                  </span>{" "}
                  {stripHtmlTags(c.content)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
