/** @jsxImportSource @emotion/react */
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { css } from '@emotion/react';

const containerStyle = css`
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
`;

const profileCardStyle = css`
  margin: 20px 0;
  padding: 15px;
  background-color: #f0f0f0;
  border-radius: 4px;
`;

const buttonStyle = css`
  background-color: #007bff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 10px;

  &:hover {
    background-color: #0056b3;
  }

  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
`;

const ProfileView = () => {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.profile || {});

  useEffect(() => {
    dispatch({ type: 'PROFILE_FETCH_REQUEST' });
  }, [dispatch]);

  if (loading && !user) {
    return <div css={containerStyle}>Loading profile...</div>;
  }

  if (error) {
    return <div css={containerStyle}>Error: {error}</div>;
  }

  if (!user) {
    return <div css={containerStyle}>No profile data available</div>;
  }

  return (
    <div css={containerStyle}>
      <h3>User Profile</h3>
      <div css={profileCardStyle}>
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Age:</strong> {user.age}</p>
        <p><strong>Pension Plan:</strong> {user.pensionPlan}</p>
      </div>
      <button
        css={buttonStyle}
        onClick={() => dispatch({ type: 'PROFILE_FETCH_REQUEST' })}
        disabled={loading}
      >
        {loading ? 'Refreshing...' : 'Refresh Profile'}
      </button>
    </div>
  );
};

export default ProfileView;
