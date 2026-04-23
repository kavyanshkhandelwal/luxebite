import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { searchRestaurants } from '../api/restaurantApi';
import { Button } from '../components/ui/button';

const SearchPage = () => {
  const { city } = useParams();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        const result = await searchRestaurants(city, page);
        setRestaurants(result.data);
        setPagination(result.pagination);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (city) {
      fetchRestaurants();
    }
  }, [city, page]);

  const handleRestaurantClick = (restaurantId) => {
    navigate(`/detail/${restaurantId}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading restaurants...</div>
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

  return (
    <div className="space-y-6 fade-in">
      <div className="flex justify-between items-center fade-in-up">
        <div>
          <h1 className="text-3xl font-bold">Restaurants in {city}</h1>
          <p className="text-muted">
            {pagination?.total || 0} restaurants found
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => navigate('/')}
        >
          Back to Home
        </Button>
      </div>

      {restaurants.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-xl font-semibold mb-2">No restaurants found</h3>
          <p className="text-muted">
            Try searching in a different city or check back later.
          </p>
        </div>
      ) : (
        <>
          <div className="restaurant-grid">
            {restaurants.map((restaurant, index) => (
              <div
                key={restaurant.id}
                className="restaurant-card fade-in-scale"
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => handleRestaurantClick(restaurant.id)}
              >
                <div className="restaurant-card-image">
                  {restaurant.imageUrl ? (
                    <img
                      src={restaurant.imageUrl}
                      alt={restaurant.restaurantName}
                      className="restaurant-card-image"
                    />
                  ) : (
                    <div className="restaurant-card-image bg-hover"></div>
                  )}
                </div>
                <div className="restaurant-card-content">
                  <h3 className="restaurant-card-title">
                    {restaurant.restaurantName}
                  </h3>
                  <p className="restaurant-card-cuisines">
                    {restaurant.cuisines?.join(', ')}
                  </p>
                  <div className="restaurant-card-details">
                    <span>${restaurant.deliveryPrice} delivery</span>
                    <span>{restaurant.estimatedDeliveryTime} min</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex justify-center space-x-2 mt-8">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <span className="px-4 py-2">
                Page {page} of {pagination.pages}
              </span>
              <Button
                variant="outline"
                disabled={page === pagination.pages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchPage;
