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
    const itemsTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    return itemsTotal + (restaurant?.deliveryPrice || 0);
  };

  const handleCheckout = () => {
    // This would navigate to checkout page - for now just show alert
    alert('Checkout functionality would be implemented here');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading restaurant...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center">
        <div className="text-red-500 mb-4">Error: {error}</div>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="text-center">
        <div className="text-lg mb-4">Restaurant not found</div>
        <Button onClick={() => navigate('/search')}>Back to Search</Button>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Restaurant Info */}
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-4">{restaurant.restaurantName}</h1>
          <div className="aspect-video bg-gray-200 rounded-lg mb-4">
            {restaurant.imageUrl && (
              <img
                src={restaurant.imageUrl}
                alt={restaurant.restaurantName}
                className="w-full h-full object-cover rounded-lg"
              />
            )}
          </div>
          <div className="flex gap-4 mb-4">
            <span className="text-sm bg-muted px-3 py-1 rounded-full">
              {restaurant.cuisines?.join(', ')}
            </span>
            <span className="text-sm bg-muted px-3 py-1 rounded-full">
              ${restaurant.deliveryPrice} delivery
            </span>
            <span className="text-sm bg-muted px-3 py-1 rounded-full">
              {restaurant.estimatedDeliveryTime} min
            </span>
          </div>
        </div>

        {/* Menu */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Menu</h2>
          {restaurant.menuItems?.length === 0 ? (
            <p className="text-muted-foreground">No menu items available</p>
          ) : (
            <div className="space-y-4">
              {restaurant.menuItems?.map((item) => {
                const cartItem = cartItems.find(ci => ci.id === item.id);
                return (
                  <div key={item.id} className="border rounded-lg p-4 flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-lg font-medium">${item.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {cartItem ? (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, cartItem.quantity - 1)}
                          >
                            -
                          </Button>
                          <span className="w-8 text-center">{cartItem.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, cartItem.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>
                      ) : (
                        <Button onClick={() => addToCart(item)}>
                          Add to Cart
                        </Button>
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
      <div className="lg:col-span-1">
        <div className="border rounded-lg p-6 sticky top-4">
          <h2 className="text-xl font-bold mb-4">Your Cart</h2>
          {cartItems.length === 0 ? (
            <p className="text-muted-foreground">Your cart is empty</p>
          ) : (
            <>
              <div className="space-y-2 mb-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div>
                      <span className="font-medium">{item.name}</span>
                      <span className="text-sm text-muted-foreground ml-2">
                        x{item.quantity}
                      </span>
                    </div>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>
                    ${cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery:</span>
                  <span>${restaurant.deliveryPrice}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>${getTotalPrice().toFixed(2)}</span>
                </div>
              </div>
              
              <Button 
                className="w-full mt-4" 
                onClick={handleCheckout}
                disabled={cartItems.length === 0}
              >
                Proceed to Checkout
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DetailPage;
