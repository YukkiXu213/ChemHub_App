import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../styling/PostPage.css';

const PostPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');

  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/statuses/${id}`);
        if (!res.ok) throw new Error('Post not found');
        const data = await res.json();
        setPost(data);
        setEditTitle(data.title);
        setEditContent(data.content || '');
        setEditImageUrl(data.imageUrl || '');
      } catch (err) {
        setError(err.message);
      }
    };
    fetchPost();
  }, [id]);

  const handleUpvote = async () => {
    const res = await fetch(`/api/statuses/${id}/upvote`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      setPost((prev) => ({ ...prev, upvotes: data.upvotes }));
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    const res = await fetch(`/api/statuses/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: comment }),
    });
    if (res.ok) {
      const data = await res.json();
      setPost((prev) => ({ ...prev, comments: data.comments }));
      setComment('');
    }
  };

  const handleSaveEdit = async () => {
    const res = await fetch(`/api/statuses/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title: editTitle, content: editContent, imageUrl: editImageUrl }),
    });
    if (res.ok) {
      const data = await res.json();
      setPost((prev) => ({ ...prev, ...data.status }));
      setIsEditing(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    const res = await fetch(`/api/statuses/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) navigate('/');
  };

  if (error) return <div className="post-page"><p className="error-message">{error}</p></div>;
  if (!post) return <div className="post-page"><p>Loading...</p></div>;

  const isAuthor = token && post.userId?._id === userId;

  return (
    <div className="post-page">
      <button className="back-btn" onClick={() => navigate('/')}>← Back</button>

      {isEditing ? (
        <div className="edit-form">
          <input
            className="form-input"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Title"
          />
          <textarea
            className="form-textarea"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            placeholder="Content"
          />
          <input
            className="form-input"
            value={editImageUrl}
            onChange={(e) => setEditImageUrl(e.target.value)}
            placeholder="Image URL"
          />
          <div className="edit-actions">
            <button className="save-btn" onClick={handleSaveEdit}>Save</button>
            <button className="cancel-btn" onClick={() => setIsEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <h1 className="post-title">{post.title}</h1>
          <div className="post-meta">
            <span>by {post.userId?.username || 'Unknown'}</span>
            <span>{new Date(post.createdAt).toLocaleString()}</span>
          </div>

          {post.imageUrl && (
            <img className="post-image" src={post.imageUrl} alt="post" />
          )}

          {post.content && <p className="post-content">{post.content}</p>}

          <div className="post-actions">
            <button className="upvote-btn" onClick={handleUpvote}>▲ Upvote ({post.upvotes})</button>
            {isAuthor && (
              <>
                <button className="edit-btn" onClick={() => setIsEditing(true)}>Edit</button>
                <button className="delete-btn" onClick={handleDelete}>Delete</button>
              </>
            )}
          </div>
        </>
      )}

      <div className="comments-section">
        <h3>Comments ({post.comments?.length || 0})</h3>
        <form onSubmit={handleComment} className="comment-form">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Leave a comment..."
            className="form-textarea"
            required
          />
          <button type="submit" className="submit-btn">Submit</button>
        </form>
        <ul className="comment-list">
          {post.comments?.slice().reverse().map((c) => (
            <li key={c._id} className="comment-item">
              <p>{c.content}</p>
              <small>{new Date(c.createdAt).toLocaleString()}</small>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default PostPage;
