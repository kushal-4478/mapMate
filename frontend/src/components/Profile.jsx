import React, { useState, useEffect } from 'react';
import './Profile.css';
import api from '../services/api';

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const [personalDetails, setPersonalDetails] = useState({
    occupation: '',
    education: '',
    languages: [],
    bio: '',
    age: ''
  });

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get('/api/users/profile');
        setUserData(response.data);
        // Initialize personal details from fetched data
        setPersonalDetails({
          occupation: response.data.personalDetails?.occupation || '',
          education: response.data.personalDetails?.education || '',
          languages: response.data.personalDetails?.languages || [],
          bio: response.data.personalDetails?.bio || '',
          age: response.data.personalDetails?.age || ''
        });
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching profile:', error);
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handlePersonalDetailsUpdate = async () => {
    try {
      await api.put('/api/users/update-personal-details', personalDetails);

      // Update local state
      setUserData(prev => ({
        ...prev,
        personalDetails: {
          ...prev.personalDetails,
          ...personalDetails
        }
      }));
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating personal details:', error);
    }
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAvatarError('Please choose an image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Please choose an image smaller than 5 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);
    setAvatarError('');
    setIsUploadingAvatar(true);

    try {
      const response = await api.post('/api/users/upload-avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUserData((previous) => ({
        ...previous,
        avatar: response.data.avatar
      }));
    } catch (error) {
      setAvatarError(error.response?.data?.message || 'Unable to update your profile picture.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  if (isLoading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="avatar-upload">
          <div className="profile-avatar">
            {userData?.avatar?.url ? (
              <img src={userData.avatar.url} alt={`${userData.username}'s profile`} />
            ) : (
              <span aria-hidden="true">{userData?.username?.trim()?.[0]?.toUpperCase() || 'U'}</span>
            )}
          </div>
          <label className={`avatar-upload-button ${isUploadingAvatar ? 'is-uploading' : ''}`}>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarUpload}
              disabled={isUploadingAvatar}
            />
            {isUploadingAvatar ? 'Uploading…' : 'Update photo'}
          </label>
        </div>
        {avatarError && <p className="avatar-error" role="alert">{avatarError}</p>}
        <h1>{userData?.username}</h1>
        <p className="email">{userData?.email}</p>
      </div>

      <div className="info-card">
        <div className="card-header">
          <h3>Personal Details</h3>
          <button 
            className="edit-button"
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {isEditing ? (
          <div className="edit-form">
            <div className="form-group">
              <label>Occupation</label>
              <input
                type="text"
                value={personalDetails.occupation}
                onChange={(e) => setPersonalDetails(prev => ({
                  ...prev,
                  occupation: e.target.value
                }))}
              />
            </div>
            <div className="form-group">
              <label>Education</label>
              <input
                type="text"
                value={personalDetails.education}
                onChange={(e) => setPersonalDetails(prev => ({
                  ...prev,
                  education: e.target.value
                }))}
              />
            </div>
            <div className="form-group">
              <label>Languages (comma separated)</label>
              <input
                type="text"
                value={personalDetails.languages.join(', ')}
                onChange={(e) => setPersonalDetails(prev => ({
                  ...prev,
                  languages: e.target.value.split(',').map(lang => lang.trim())
                }))}
              />
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea
                value={personalDetails.bio}
                onChange={(e) => setPersonalDetails(prev => ({
                  ...prev,
                  bio: e.target.value
                }))}
              />
            </div>
            <button 
              className="save-button"
              onClick={handlePersonalDetailsUpdate}
            >
              Save Changes
            </button>
          </div>
        ) : (
          <div className="info-grid">
            <div className="info-item">
              <span className="label">Occupation</span>
              <span className="value">{userData?.personalDetails?.occupation || 'Not specified'}</span>
            </div>
            <div className="info-item">
              <span className="label">Education</span>
              <span className="value">{userData?.personalDetails?.education || 'Not specified'}</span>
            </div>
            <div className="info-item">
              <span className="label">Languages</span>
              <span className="value">
                {userData?.personalDetails?.languages?.join(', ') || 'Not specified'}
              </span>
            </div>
            <div className="info-item full-width">
              <span className="label">Bio</span>
              <span className="value">{userData?.personalDetails?.bio || 'No bio available'}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
