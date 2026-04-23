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
        const token = await getAccessTokenSilently();
        const data = await getCurrentUser(token);
        setUserData(data);
        setFormData({
          name: data.name || '',
          addressLine1: data.addressLine1 || '',
          city: data.city || '',
          country: data.country || '',
        });
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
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
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 fade-in">
      <div className="flex justify-between items-center fade-in-up">
        <h1 className="text-3xl font-bold">My Profile</h1>
        {!editing && (
          <Button onClick={() => setEditing(true)}>
            Edit Profile
          </Button>
        )}
      </div>

      {error && (
        <div className="form-error fade-in">
          {error}
        </div>
      )}

      {editing ? (
        <form onSubmit={handleSubmit} className="form-container fade-in-up">
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input
              type="email"
              id="email"
              value={user.email}
              disabled
              className="form-input"
              style={{ backgroundColor: 'var(--bg-hover)', opacity: 0.7 }}
            />
            <p className="text-sm text-muted">Email cannot be changed</p>
          </div>

          <div className="form-group">
            <label htmlFor="name" className="form-label">
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="addressLine1" className="form-label">
              Address
            </label>
            <input
              type="text"
              id="addressLine1"
              name="addressLine1"
              value={formData.addressLine1}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter your address"
            />
          </div>

          <div className="form-group">
            <label htmlFor="city" className="form-label">
              City
            </label>
            <input
              type="text"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter your city"
            />
          </div>

          <div className="form-group">
            <label htmlFor="country" className="form-label">
              Country
            </label>
            <input
              type="text"
              id="country"
              name="country"
              value={formData.country}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter your country"
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={saving} className="form-button">
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-4 fade-in-up">
          <div className="form-container">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Account Information</h3>
                <div className="space-y-2">
                  <div>
                    <span className="text-sm text-muted">Email:</span>
                    <p className="font-medium">{user.email}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted">Name:</span>
                    <p className="font-medium">{userData?.name || 'Not set'}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Delivery Address</h3>
                <div className="space-y-2">
                  <div>
                    <span className="text-sm text-muted">Address:</span>
                    <p className="font-medium">{userData?.addressLine1 || 'Not set'}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted">City:</span>
                    <p className="font-medium">{userData?.city || 'Not set'}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted">Country:</span>
                    <p className="font-medium">{userData?.country || 'Not set'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfilePage;
