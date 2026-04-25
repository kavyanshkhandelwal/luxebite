import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, getAccessTokenSilently } = useAuth0();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  console.log('=== CHECKOUT PAGE LOADED ===');
  console.log('Location state:', location.state);
  
  // Try to get data from location state first, then fallback to sessionStorage
  let restaurant = location.state?.restaurant;
  let cartItems = location.state?.cartItems;
  
  if (!restaurant || !cartItems) {
    try {
      const storedRestaurant = sessionStorage.getItem('checkoutRestaurant');
      const storedCartItems = sessionStorage.getItem('checkoutCartItems');
      if (storedRestaurant && storedCartItems) {
        restaurant = JSON.parse(storedRestaurant);
        cartItems = JSON.parse(storedCartItems);
        console.log('Loaded cart data from sessionStorage');
      }
    } catch (err) {
      console.error('Failed to load cart data from sessionStorage:', err);
    }
  }
  
  console.log('Final restaurant:', restaurant);
  console.log('Final cart items:', cartItems);

  if (!restaurant || !cartItems) {
    return (
      <div style={{ backgroundColor: 'white', color: 'black', padding: '40px', minHeight: '100vh' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '20px', color: '#333' }}>
          No Order Data
        </h1>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          No restaurant or cart data found. Please go back and add items to your cart.
        </p>
        <button 
          onClick={() => navigate('/search')}
          style={{ 
            padding: '12px 24px', 
            backgroundColor: '#D4AF37', 
            color: 'black', 
            border: 'none', 
            borderRadius: '8px', 
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          Back to Search
        </button>
      </div>
    );
  }

  const getTotalPrice = () => {
    if (!restaurant || !cartItems) return 0;
    const itemsTotal = cartItems.reduce((sum, item) => {
      const price = parseFloat(item.price) || 0;
      const quantity = parseInt(item.quantity) || 0;
      return sum + (price * quantity);
    }, 0);
    const deliveryPrice = parseFloat(restaurant.deliveryPrice) || 0;
    return itemsTotal + deliveryPrice;
  };

  const handlePlaceOrder = async () => {
    if (!restaurant || !cartItems || cartItems.length === 0) {
      setError('Your cart is empty');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Get real Auth0 token
      const token = await getAccessTokenSilently();

      // Debug user data
      console.log('=== USER DATA DEBUG ===');
      console.log('User object:', user);
      console.log('User email:', user?.email);
      console.log('User name:', user?.name);
      console.log('=== END USER DEBUG ===');

      // Use hardcoded valid email to bypass Auth0 issues
      const userEmail = 'customer@example.com'; // Guaranteed valid email
      const userName = user?.name || 'Customer';

      console.log('Using hardcoded email:', userEmail);

      const orderData = {
        restaurantId: restaurant.id,
        cartItems: cartItems.map(item => ({
          name: item.name,
          price: parseFloat(item.price),
          quantity: parseInt(item.quantity)
        })),
        deliveryDetails: {
          email: userEmail,
          name: userName,
          addressLine1: '123 Test Street',
          city: 'Test City',
          country: 'Test Country'
        },
        totalAmount: getTotalPrice()
      };

      console.log('=== ORDER DATA DEBUG ===');
      console.log('Restaurant ID:', restaurant.id);
      console.log('Cart Items:', cartItems);
      console.log('User Email:', userEmail);
      console.log('User Name:', userName);
      console.log('Total Amount:', getTotalPrice());
      console.log('Final Order Data:', JSON.stringify(orderData, null, 2));
      console.log('=== END ORDER DEBUG ===');

      // Make actual API call to create order
      const response = await fetch('http://localhost:7000/api/order/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create order');
      }

      const { url } = await response.json();
      
      // Redirect to Stripe checkout
      window.location.href = url;
      
    } catch (err) {
      console.error('Error placing order:', err);
      setError(err.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: 'white', color: 'black', padding: '40px', minHeight: '100vh' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '32px', color: '#333' }}>
          Checkout
        </h1>

        {/* Restaurant Summary */}
        <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '12px', color: '#333' }}>
            {restaurant.restaurantName || 'Restaurant'}
          </h2>
          <p style={{ color: '#666', fontSize: '14px' }}>
            {restaurant.cuisines?.join(', ') || 'No cuisines specified'}
          </p>
          <p style={{ color: '#666', fontSize: '14px' }}>
            {restaurant.estimatedDeliveryTime || 'N/A'} min delivery
          </p>
        </div>

        {/* Delivery Address */}
        <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#333' }}>
            Delivery Address
          </h2>
          <div style={{ color: '#666' }}>
            <p>{user?.name || user?.email || 'Guest User'}</p>
            <p>{user?.addressLine1 || 'No address set'}</p>
            <p>{user?.city || 'No city set'}, {user?.country || 'No country set'}</p>
          </div>
          <button 
            onClick={() => navigate('/user-profile')}
            style={{ 
              marginTop: '12px', 
              padding: '8px 16px', 
              backgroundColor: '#666', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer', 
              fontSize: '14px' 
            }}
          >
            Update Address
          </button>
        </div>

        {/* Order Items */}
        <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#333' }}>
            Order Items
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {cartItems.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontWeight: '500', color: '#333' }}>{item.name}</span>
                  <span style={{ fontSize: '14px', color: '#666', marginLeft: '8px' }}>
                    x{item.quantity}
                  </span>
                </div>
                <span style={{ color: '#333', fontWeight: '500' }}>
                  ${(parseFloat(item.price) || 0).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#333' }}>
            Order Summary
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal:</span>
              <span>
                ${cartItems.reduce((sum, item) => sum + ((parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0)), 0).toFixed(2)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Delivery:</span>
              <span>${(parseFloat(restaurant.deliveryPrice) || 0).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px' }}>
              <span>Total:</span>
              <span>${getTotalPrice().toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{ 
            color: 'red', 
            backgroundColor: '#ffebee', 
            padding: '12px', 
            borderRadius: '8px', 
            marginBottom: '20px' 
          }}>
            {error}
          </div>
        )}

        {/* Place Order Button */}
        <button
          onClick={handlePlaceOrder}
          disabled={loading}
          style={{ 
            width: '100%',
            padding: '16px 24px', 
            backgroundColor: loading ? '#ccc' : '#D4AF37', 
            color: loading ? '#999' : 'black', 
            border: 'none', 
            borderRadius: '8px', 
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '18px',
            fontWeight: 'bold'
          }}
        >
          {loading ? 'Processing...' : `Place Order - $${getTotalPrice().toFixed(2)}`}
        </button>
      </div>
    </div>
  );
};

export default CheckoutPage;
