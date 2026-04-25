import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { getMyRestaurant, createRestaurant, updateRestaurant } from '../api/restaurantApi';
import { Button } from '../components/ui/button';

const ManageRestaurantPage = () => {
  const { getAccessTokenSilently } = useAuth0();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    restaurantName: '',
    city: '',
    country: '',
    deliveryPrice: '',
    estimatedDeliveryTime: '',
    cuisines: '',
    menuItems: [],
  });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        console.log('Manage Restaurant: Fetching restaurant data...');
        const token = await getAccessTokenSilently();
        const data = await getMyRestaurant(token);
        console.log('Manage Restaurant Data:', data);
        setRestaurant(data);
        setFormData({
          restaurantName: data.restaurantName || '',
          city: data.city || '',
          country: data.country || '',
          deliveryPrice: data.deliveryPrice || '',
          estimatedDeliveryTime: data.estimatedDeliveryTime || '',
          cuisines: data.cuisines?.join(', ') || '',
          menuItems: data.menuItems || [],
        });
        setError(null);
      } catch (err) {
        console.log('Manage Restaurant: No restaurant found, showing create form');
        setRestaurant(null);
        setError(null);
      } finally {
        console.log('Manage Restaurant: Setting loading to false');
        setLoading(false);
      }
    };

    fetchRestaurant();
  }, [getAccessTokenSilently]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file);
  };

  const handleMenuItemChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      menuItems: prev.menuItems.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const addMenuItem = () => {
    setFormData(prev => ({
      ...prev,
      menuItems: [...prev.menuItems, { name: '', price: '' }]
    }));
  };

  const removeMenuItem = (index) => {
    setFormData(prev => ({
      ...prev,
      menuItems: prev.menuItems.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const token = await getAccessTokenSilently();
      
      const cuisinesArray = formData.cuisines.split(',').map(c => c.trim()).filter(Boolean);
      const menuItemsArray = formData.menuItems.filter(item => item.name && item.price);
      
      const restaurantData = {
        ...formData,
        cuisines: JSON.stringify(cuisinesArray),
        menuItems: menuItemsArray.length > 0 ? JSON.stringify(menuItemsArray) : '[]',
        imageFile,
      };
      
      console.log('=== RESTAURANT CREATION DATA ===');
      console.log('restaurantData:', restaurantData);
      console.log('cuisinesArray:', cuisinesArray);
      console.log('menuItemsArray:', menuItemsArray);
      console.log('=== END DATA ===');

      let result;
      if (restaurant) {
        result = await updateRestaurant(restaurantData, token);
      } else {
        result = await createRestaurant(restaurantData, token);
      }

      setRestaurant(result);
      setError(null);
      alert('Restaurant saved successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    console.log('ManageRestaurantPage: Still loading, loading state:', loading);
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'white' }}>
        <div style={{ color: 'black', fontSize: '18px' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: 'white', color: 'black', padding: '20px', minHeight: '100vh' }}>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>
          {restaurant ? 'Edit Restaurant' : 'Create Restaurant'}
        </h1>
      </div>

      {error && (
        <div style={{ color: 'red', backgroundColor: '#ffebee', padding: '10px', marginBottom: '20px', borderRadius: '4px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Basic Information */}
        <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>Basic Information</h2>
          
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Restaurant Name *</label>
            <input
              type="text"
              name="restaurantName"
              value={formData.restaurantName}
              onChange={handleInputChange}
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              placeholder="Enter restaurant name"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>City *</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                placeholder="Enter city"
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Country *</label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleInputChange}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                placeholder="Enter country"
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Delivery Price ($) *</label>
              <input
                type="number"
                name="deliveryPrice"
                value={formData.deliveryPrice}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                placeholder="5.99"
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Estimated Delivery Time (minutes) *</label>
              <input
                type="number"
                name="estimatedDeliveryTime"
                value={formData.estimatedDeliveryTime}
                onChange={handleInputChange}
                min="1"
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                placeholder="30"
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Cuisines (comma-separated) *</label>
            <input
              type="text"
              name="cuisines"
              value={formData.cuisines}
              onChange={handleInputChange}
              placeholder="Italian, Pizza, Fast Food"
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              required
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Restaurant Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
            {restaurant?.imageUrl && (
              <div style={{ marginTop: '10px' }}>
                <img
                  src={restaurant.imageUrl}
                  alt="Current restaurant"
                  style={{ height: '128px', width: '128px', objectFit: 'cover', borderRadius: '8px' }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Menu Items */}
        <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>Menu Items</h2>
            <button
              type="button"
              onClick={addMenuItem}
              style={{ 
                padding: '8px 16px', 
                backgroundColor: '#D4AF37', 
                color: 'black', 
                border: 'none', 
                borderRadius: '4px', 
                cursor: 'pointer' 
              }}
            >
              Add Menu Item
            </button>
          </div>

          {formData.menuItems.length === 0 ? (
            <p style={{ color: '#666', fontStyle: 'italic' }}>No menu items added yet</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {formData.menuItems.map((item, index) => (
                <div key={index} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>Menu Item {index + 1}</h3>
                    <button
                      type="button"
                      onClick={() => removeMenuItem(index)}
                      style={{ 
                        padding: '4px 8px', 
                        backgroundColor: '#f44336', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px', 
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Remove
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Item Name *</label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleMenuItemChange(index, 'name', e.target.value)}
                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                        placeholder="Pizza Margherita"
                        required
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Price ($) *</label>
                      <input
                        type="number"
                        value={item.price}
                        onChange={(e) => handleMenuItemChange(index, 'price', e.target.value)}
                        step="0.01"
                        min="0"
                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                        placeholder="12.99"
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <button 
            type="submit" 
            disabled={saving}
            style={{ 
              padding: '12px 24px', 
              backgroundColor: '#D4AF37', 
              color: 'black', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: saving ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            {saving ? 'Saving...' : (restaurant ? 'Update Restaurant' : 'Create Restaurant')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ManageRestaurantPage;
