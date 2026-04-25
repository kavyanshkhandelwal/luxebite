import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { getCurrentUser, updateCurrentUser } from '../api/userApi';
import { Button } from '../components/ui/button';

const UserProfilePage = () => {
  const { user, getAccessTokenSilently } = useAuth0();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    addressLine1: '',
    city: '',
    country: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        console.log('Profile Page: Fetching user data...');
        const token = await getAccessTokenSilently();
        const data = await getCurrentUser(token);
        console.log('Profile Page Data:', data);
        setUserData(data);
        setFormData({
          name: data.name || '',
          addressLine1: data.addressLine1 || '',
          city: data.city || '',
          country: data.country || '',
        });
        setError(null);
      } catch (err) {
        console.error('Profile Page Error:', err);
        setError(err.message);
      } finally {
        console.log('Profile Page: Setting loading to false');
        setLoading(false);
      }
    };

    fetchUserData();
  }, [getAccessTokenSilently]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const token = await getAccessTokenSilently();
      const updatedData = await updateCurrentUser(formData, token);
      setUserData(updatedData);
      setEditing(false);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: userData.name || '',
      addressLine1: userData.addressLine1 || '',
      city: userData.city || '',
      country: userData.country || '',
    });
    setEditing(false);
  };

  if (loading) {
    console.log('UserProfilePage: Still loading, loading state:', loading);
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'white' }}>
        <div style={{ color: 'black', fontSize: '18px' }}>Loading profile...</div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: 'white', color: 'black', padding: '20px', minHeight: '100vh' }}>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>My Profile</h1>
        {!editing && (
          <button 
            onClick={() => setEditing(true)}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#D4AF37', 
              color: 'black', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer' 
            }}
          >
            Edit Profile
          </button>
        )}
      </div>

      {error && (
        <div style={{ color: 'red', backgroundColor: '#ffebee', padding: '10px', marginBottom: '20px', borderRadius: '4px' }}>
          {error}
        </div>
      )}

      {editing ? (
        <form onSubmit={handleSubmit} style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email</label>
            <input
              type="email"
              value={user.email}
              disabled
              style={{ 
                width: '100%', 
                padding: '8px', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                backgroundColor: '#e9e9e9'
              }}
            />
            <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>Email cannot be changed</p>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              placeholder="Enter your name"
              required
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Address</label>
            <input
              type="text"
              name="addressLine1"
              value={formData.addressLine1}
              onChange={handleInputChange}
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              placeholder="Enter your address"
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              placeholder="Enter your city"
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Country</label>
            <input
              type="text"
              name="country"
              value={formData.country}
              onChange={handleInputChange}
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              placeholder="Enter your country"
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              type="submit" 
              disabled={saving}
              style={{ 
                padding: '10px 20px', 
                backgroundColor: '#D4AF37', 
                color: 'black', 
                border: 'none', 
                borderRadius: '4px', 
                cursor: saving ? 'not-allowed' : 'pointer' 
              }}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button 
              type="button" 
              onClick={handleCancel}
              style={{ 
                padding: '10px 20px', 
                backgroundColor: '#666', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px', 
                cursor: 'pointer' 
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '10px' }}>Account Information</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <span style={{ fontSize: '14px', color: '#666' }}>Email:</span>
                <p style={{ margin: '0', fontWeight: '500' }}>{user.email}</p>
              </div>
              <div>
                <span style={{ fontSize: '14px', color: '#666' }}>Name:</span>
                <p style={{ margin: '0', fontWeight: '500' }}>{userData?.name || 'Not set'}</p>
              </div>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '10px' }}>Delivery Address</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <span style={{ fontSize: '14px', color: '#666' }}>Address:</span>
                <p style={{ margin: '0', fontWeight: '500' }}>{userData?.addressLine1 || 'Not set'}</p>
              </div>
              <div>
                <span style={{ fontSize: '14px', color: '#666' }}>City:</span>
                <p style={{ margin: '0', fontWeight: '500' }}>{userData?.city || 'Not set'}</p>
              </div>
              <div>
                <span style={{ fontSize: '14px', color: '#666' }}>Country:</span>
                <p style={{ margin: '0', fontWeight: '500' }}>{userData?.country || 'Not set'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfilePage;
