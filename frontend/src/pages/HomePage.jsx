import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styling/HomePage.css';

const Homepage = () => {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch('/api/statuses');
        if (!response.ok) throw new Error('Failed to fetch posts.');
        const data = await response.json();
        setPosts(data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchPosts();
  }, []);

  const filtered = posts
    .filter((p) => p.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'upvotes') return b.upvotes - a.upvotes;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  return (
    <div className="homepage-container">
      <h2 className="homepage-header">ChemHub Feed</h2>

      <div className="feed-controls">
        <input
          className="search-input"
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="sort-buttons">
          <span>Sort by:</span>
          <button
            className={sortBy === 'createdAt' ? 'sort-btn active' : 'sort-btn'}
            onClick={() => setSortBy('createdAt')}
          >
            Newest
          </button>
          <button
            className={sortBy === 'upvotes' ? 'sort-btn active' : 'sort-btn'}
            onClick={() => setSortBy('upvotes')}
          >
            Top
          </button>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <ul className="status-list">
        {filtered.length > 0 ? (
          filtered.map((post) => (
            <li
              key={post._id}
              className="status-item clickable"
              onClick={() => navigate(`/posts/${post._id}`)}
            >
              <div className="post-title">{post.title}</div>
              <div className="post-meta">
                <span>{new Date(post.createdAt).toLocaleString()}</span>
                <span className="upvote-count">▲ {post.upvotes}</span>
              </div>
            </li>
          ))
        ) : (
          <p className="no-statuses">No posts found.</p>
        )}
      </ul>
    </div>
  );
};

export default Homepage;
