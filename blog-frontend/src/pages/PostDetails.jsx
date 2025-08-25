import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function PostDetails() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comment, setComment] = useState("");

  useEffect(() => {
    axios.get(`http://localhost:5000/api/posts`).then(res => {
      setPost(res.data.find(p => p._id === id));
    });
  }, [id]);

  const like = async () => {
    await axios.post(`http://localhost:5000/api/posts/${id}/like`, {}, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    });
    alert("You liked the post.");
  };

  const addComment = async () => {
    await axios.post(`http://localhost:5000/api/posts/${id}/comment`, {
      content: comment
    }, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    });
    setComment("");
    alert("Comment added.");
  };

  if (!post) return <p>Loading...</p>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">{post.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: post.content }} className="prose my-4"></div>

      <button onClick={like} className="bg-blue-600 px-4 py-2 text-white rounded">❤️ Like</button>

      <div className="mt-8">
        <h2 className="text-xl font-bold mb-2">Add Comment</h2>
        <textarea value={comment} onChange={e => setComment(e.target.value)}
          className="w-full border p-2 mb-2" />
        <button onClick={addComment} className="bg-green-600 text-white px-4 py-2 rounded">Comment</button>
      </div>
    </div>
  );
}
