import React, { useState } from 'react';
import api from '../services/api';
import './UserSearch.css';

const UserSearch = ({ onUserSelect }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleSearch = async (value) => {
        setSearchTerm(value);

        if (!value.trim()) {
            setSearchResults([]);
            return;
        }

        try {
            setLoading(true);
            if (!localStorage.getItem('authToken')) {
                throw new Error('No authentication token found');
            }

            const { data } = await api.get('/api/users/search', {
                params: { query: value }
            });

            if (data.success) {
                setSearchResults(data.users);
            }
        } catch (error) {
            console.error('Search error:', error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="user-search-container">
            <input
                type="text"
                placeholder="Search users by username or email"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="search-input"
            />
            
            {loading && <div className="search-loading">Searching...</div>}
            
            {searchResults.length > 0 && (
                <ul className="search-results">
                    {searchResults.map((user) => (
                        <li 
                            key={user._id}
                            onClick={() => {
                                onUserSelect(user);
                                setSearchResults([]);
                                setSearchTerm('');
                            }}
                        >
                            <div className="user-info">
                                <span className="username">{user.username}</span>
                                <span className="email">{user.email}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default UserSearch;
