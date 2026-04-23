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
        const token = await getAccessTokenSilently();
        const data = await getMyRestaurant(token);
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
        // Restaurant doesn't exist yet, that's okay
        setError(null);
      } finally {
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
      
      const restaurantData = {
        ...formData,
        cuisines: formData.cuisines.split(',').map(c => c.trim()).filter(Boolean),
        menuItems: formData.menuItems.filter(item => item.name && item.price),
        imageFile,
      };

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
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">
          {restaurant ? 'Edit Restaurant' : 'Create Restaurant'}
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="border rounded-lg p-6 space-y-4">
          <h2 className="text-xl font-semibold">Basic Information</h2>
          
          <div>
            <label htmlFor="restaurantName" className="block text-sm font-medium mb-2">
              Restaurant Name *
            </label>
            <input
              type="text"
              id="restaurantName"
              name="restaurantName"
              value={formData.restaurantName}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="city" className="block text-sm font-medium mb-2">
                City *
              </label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label htmlFor="country" className="block text-sm font-medium mb-2">
                Country *
              </label>
              <input
                type="text"
                id="country"
                name="country"
                value={formData.country}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="deliveryPrice" className="block text-sm font-medium mb-2">
                Delivery Price ($) *
              </label>
              <input
                type="number"
                id="deliveryPrice"
                name="deliveryPrice"
                value={formData.deliveryPrice}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label htmlFor="estimatedDeliveryTime" className="block text-sm font-medium mb-2">
                Estimated Delivery Time (minutes) *
              </label>
              <input
                type="number"
                id="estimatedDeliveryTime"
                name="estimatedDeliveryTime"
                value={formData.estimatedDeliveryTime}
                onChange={handleInputChange}
                min="1"
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="cuisines" className="block text-sm font-medium mb-2">
              Cuisines (comma-separated) *
            </label>
            <input
              type="text"
              id="cuisines"
              name="cuisines"
              value={formData.cuisines}
              onChange={handleInputChange}
              placeholder="Italian, Pizza, Fast Food"
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label htmlFor="imageFile" className="block text-sm font-medium mb-2">
              Restaurant Image
            </label>
            <input
              type="file"
              id="imageFile"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {restaurant?.imageUrl && (
              <div className="mt-2">
                <img
                  src={restaurant.imageUrl}
                  alt="Current restaurant"
                  className="h-32 w-32 object-cover rounded"
                />
              </div>
            )}
          </div>
        </div>

        {/* Menu Items */}
        <div className="border rounded-lg p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Menu Items</h2>
            <Button type="button" onClick={addMenuItem}>
              Add Menu Item
            </Button>
          </div>

          {formData.menuItems.length === 0 ? (
            <p className="text-muted-foreground">No menu items added yet</p>
          ) : (
            <div className="space-y-4">
              {formData.menuItems.map((item, index) => (
                <div key={index} className="border rounded p-4 space-y-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium">Menu Item {index + 1}</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeMenuItem(index)}
                    >
                      Remove
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Item Name *
                      </label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleMenuItemChange(index, 'name', e.target.value)}
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Pizza Margherita"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Price ($) *
                      </label>
                      <input
                        type="number"
                        value={item.price}
                        onChange={(e) => handleMenuItemChange(index, 'price', e.target.value)}
                        step="0.01"
                        min="0"
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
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

        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : (restaurant ? 'Update Restaurant' : 'Create Restaurant')}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ManageRestaurantPage;
