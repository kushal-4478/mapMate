import React from 'react';
import { Link } from 'react-router-dom';

const ComingSoon = ({ feature }) => (
  <main className="home-container">
    <h1>{feature}</h1>
    <p className="subtitle">This feature is planned but is not available yet.</p>
    <Link to="/home" className="feature-button">Return home</Link>
  </main>
);

export default ComingSoon;
