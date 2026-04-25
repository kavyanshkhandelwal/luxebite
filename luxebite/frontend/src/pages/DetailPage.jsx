import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRestaurant } from '../api/restaurantApi';
import { Button } from '../components/ui/button';

const DetailPage = () => {
  const { restaurantId } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        setLoading(true);
        const result = await getRestaurant(restaurantId);
        setRestaurant(result);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (restaurantId) {
      fetchRestaurant();
    }
  }, [restaurantId]);

  const addToCart = (menuItem) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === menuItem.id);
      if (existingItem) {
        return prev.map(item =>
          item.id === menuItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...menuItem, quantity: 1 }];
    });
  };

  const removeFromCart = (menuItemId) => {
    setCartItems(prev => prev.filter(item => item.id !== menuItemId));
  };

  const updateQuantity = (menuItemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(menuItemId);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.id === menuItemId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const getTotalPrice = () => {
    const itemsTotal = cartItems.reduce((sum, item) => {
      const price = parseFloat(item.price) || 0;
      const quantity = parseInt(item.quantity) || 0;
      return sum + (price * quantity);
    }, 0);
    const deliveryPrice = parseFloat(restaurant?.deliveryPrice) || 0;
    return itemsTotal + deliveryPrice;
  };

  const handleCheckout = () => {
    console.log('=== CHECKOUT NAVIGATION DEBUG ===');
    console.log('Restaurant:', restaurant);
    console.log('Cart Items:', cartItems);
    console.log('=== END DEBUG ===');
    
    // Store cart data in sessionStorage for direct navigation
    try {
      sessionStorage.setItem('checkoutRestaurant', JSON.stringify(restaurant));
      sessionStorage.setItem('checkoutCartItems', JSON.stringify(cartItems));
      console.log('Cart data stored in sessionStorage');
      
      // Use full checkout now that routing is working
      window.location.href = '/test-checkout';
    } catch (err) {
      console.error('Failed to store cart data:', err);
      alert('Failed to proceed to checkout. Please try again.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'white' }}>
        <div style={{ color: 'black', fontSize: '18px' }}>Loading restaurant...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'white', color: 'black' }}>
        <div style={{ color: 'red', marginBottom: '16px' }}>Error: {error}</div>
        <button onClick={() => window.location.reload()} style={{ padding: '8px 16px', backgroundColor: '#D4AF37', color: 'black', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Try Again
        </button>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'white', color: 'black' }}>
        <div style={{ fontSize: '18px', marginBottom: '16px' }}>Restaurant not found</div>
        <button onClick={() => navigate('/search')} style={{ padding: '8px 16px', backgroundColor: '#D4AF37', color: 'black', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Back to Search
        </button>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: 'white', color: 'black', padding: '20px', minHeight: '100vh' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
        {/* Restaurant Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '16px', color: '#333' }}>{restaurant.restaurantName}</h1>
            <div style={{ aspectRatio: '16/9', backgroundColor: '#f5f5f5', borderRadius: '12px', marginBottom: '16px', overflow: 'hidden' }}>
              {restaurant.imageUrl && (
                <img
                  src={restaurant.imageUrl}
                  alt={restaurant.restaurantName}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              )}
            </div>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '14px', backgroundColor: '#e9e9e9', padding: '6px 12px', borderRadius: '20px', color: '#333' }}>
                {restaurant.cuisines?.join(', ')}
              </span>
              <span style={{ fontSize: '14px', backgroundColor: '#e9e9e9', padding: '6px 12px', borderRadius: '20px', color: '#333' }}>
                ${restaurant.deliveryPrice} delivery
              </span>
              <span style={{ fontSize: '14px', backgroundColor: '#e9e9e9', padding: '6px 12px', borderRadius: '20px', color: '#333' }}>
                {restaurant.estimatedDeliveryTime} min
              </span>
            </div>
          </div>

          {/* Menu */}
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px', color: '#333' }}>Menu</h2>
            {restaurant.menuItems?.length === 0 ? (
              <p style={{ color: '#666', fontStyle: 'italic' }}>No menu items available</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {restaurant.menuItems?.map((item) => {
                  const cartItem = cartItems.find(ci => ci.id === item.id);
                  return (
                    <div key={item.id} style={{ border: '1px solid #ddd', borderRadius: '12px', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f9f9f9' }}>
                      <div>
                        <h3 style={{ fontWeight: 'bold', marginBottom: '4px', color: '#333' }}>{item.name}</h3>
                        <p style={{ fontSize: '18px', fontWeight: '500', color: '#333' }}>${item.price}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {cartItem ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <button
                              onClick={() => updateQuantity(item.id, cartItem.quantity - 1)}
                              style={{ padding: '4px 8px', backgroundColor: '#666', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}
                            >
                              -
                            </button>
                            <span style={{ width: '32px', textAlign: 'center', fontWeight: 'bold' }}>{cartItem.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, cartItem.quantity + 1)}
                              style={{ padding: '4px 8px', backgroundColor: '#666', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(item)}
                            style={{ padding: '8px 16px', backgroundColor: '#D4AF37', color: 'black', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                          >
                            Add to Cart
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Cart */}
        <div>
          <div style={{ border: '1px solid #ddd', borderRadius: '12px', padding: '24px', position: 'sticky', top: '20px', backgroundColor: '#f9f9f9' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#333' }}>Your Cart</h2>
            {cartItems.length === 0 ? (
              <p style={{ color: '#666', fontStyle: 'italic' }}>Your cart is empty</p>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {cartItems.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontWeight: '500', color: '#333' }}>{item.name}</span>
                        <span style={{ fontSize: '14px', color: '#666', marginLeft: '8px' }}>
                          x{item.quantity}
                        </span>
                      </div>
                      <span style={{ color: '#333', fontWeight: '500' }}>${((parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0)).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                
                <div style={{ borderTop: '1px solid #ddd', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  onClick={handleCheckout}
                  disabled={cartItems.length === 0}
                  style={{ 
                    width: '100%', 
                    padding: '12px 24px', 
                    backgroundColor: cartItems.length === 0 ? '#ccc' : '#D4AF37', 
                    color: cartItems.length === 0 ? '#999' : 'black', 
                    border: 'none', 
                    borderRadius: '8px', 
                    cursor: cartItems.length === 0 ? 'not-allowed' : 'pointer',
                    fontSize: '16px',
                    fontWeight: 'bold'
                  }}
                >
                  Proceed to Checkout
                </button>
                
                {/* Test button for direct navigation */}
                <button
                  onClick={() => {
                    console.log('Test direct navigation');
                    window.location.href = '/test-checkout';
                  }}
                  style={{ 
                    width: '100%', 
                    padding: '8px 16px', 
                    backgroundColor: '#666', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '6px', 
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Test Direct Checkout (No Cart Data)
                </button>
              </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailPage;
