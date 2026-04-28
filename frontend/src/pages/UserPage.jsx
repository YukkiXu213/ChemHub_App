import React, { useEffect, useState, useContext } from 'react';
import { StatusContext } from '../component/StatusContext';
import StatusForm from '../component/StatusForm';
import { useNavigate } from 'react-router-dom';
import '../styling/UserPage.css';

const UserPage = ({ isLoggedIn }) => {
  const { statuses, setStatuses } = useContext(StatusContext);
  const [user, setUser] = useState(null);
  const [description, setDescription] = useState('');
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUserId = localStorage.getItem('userId');

    if (!token || !storedUserId) {
      setError('You must log in to view this page.');
      setLoading(false);
      return;
    }

    const fetchUserData = async () => {
      try {
        const response = await fetch(`/api/users/${storedUserId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error('Failed to fetch user data');
        const data = await response.json();
        setUser(data.user);
        setDescription(data.user.description || '');
        setStatuses(data.statuses);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleSaveDescription = async () => {
    const res = await fetch(`/api/users/${userId}/description`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ description }),
    });
    if (res.ok) setIsEditingDescription(false);
  };

  if (loading) return <p>Loading...</p>;

  if (error) {
    return (
      <div>
        <p>Error: {error}</p>
        {!isLoggedIn && <button onClick={() => navigate('/login')}>Go to Login</button>}
      </div>
    );
  }

  return (
    <div className="user-page">
      <div className="user-info">
        <h1 className="user-header">{user?.username}</h1>
        <p className="user-joined">Joined: {new Date(user?.createdAt).toLocaleDateString()}</p>
        <p className="description">{description || 'No description provided'}</p>
        {isLoggedIn && userId === user?._id && (
          <button onClick={() => setIsEditingDescription(!isEditingDescription)}>
            {isEditingDescription ? 'Cancel' : 'Edit Description'}
          </button>
        )}
        {isEditingDescription && (
          <>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            <button onClick={handleSaveDescription}>Save</button>
          </>
        )}
      </div>

      <div className="status-section">
        {isLoggedIn && userId === user?._id && <StatusForm userId={userId} />}
        <h2 className="status-header">My Posts</h2>
        <ul className="status-list">
          {statuses.map((post) => (
            <li
              className="status-item clickable"
              key={post._id}
              onClick={() => navigate(`/posts/${post._id}`)}
            >
              <div className="status-content">
                <strong>{post.title}</strong>
                <small>{new Date(post.createdAt).toLocaleString()}</small>
              </div>
              <span className="upvote-count">▲ {post.upvotes ?? 0}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default UserPage;
