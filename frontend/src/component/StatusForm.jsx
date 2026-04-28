import React, { useState, useContext } from 'react';
import { StatusContext } from './StatusContext';

const StatusForm = ({ userId }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const { addStatus } = useContext(StatusContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/statuses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ userId, title, content, imageUrl }),
      });

      if (!response.ok) throw new Error('Failed to create post');

      const { newStatus } = await response.json();
      addStatus(newStatus);
      setTitle('');
      setContent('');
      setImageUrl('');
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="status-form">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Post title (required)"
        required
        className="form-input"
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Additional content (optional)"
        className="form-textarea"
      />
      <input
        type="url"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
        placeholder="Image URL (optional)"
        className="form-input"
      />
      <button type="submit" className="submit-btn">Post</button>
    </form>
  );
};

export default StatusForm;
