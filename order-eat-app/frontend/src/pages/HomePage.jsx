import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';

const HomePage = () => {
  return (
    <div className="space-y-2xl fade-in">
      {/* Featured Section */}
      <section className="text-center fade-in-up">
        <h2 className="text-3xl font-bold mb-lg">How LuxeBite Works</h2>
        <div className="feature-grid">
          <div className="feature-card fade-in-scale">
            <div className="feature-icon">
              <span className="text-2xl">🔍</span>
            </div>
            <h3 className="text-xl font-semibold">Discover</h3>
            <p className="text-muted">
              Find premium restaurants in your area with our curated search
            </p>
          </div>
          <div className="feature-card fade-in-scale">
            <div className="feature-icon">
              <span className="text-2xl">🍽️</span>
            </div>
            <h3 className="text-xl font-semibold">Order</h3>
            <p className="text-muted">
              Browse exquisite menus and place your order with elegant simplicity
            </p>
          </div>
          <div className="feature-card fade-in-scale">
            <div className="feature-icon">
              <span className="text-2xl">🚚</span>
            </div>
            <h3 className="text-xl font-semibold">Savor</h3>
            <p className="text-muted">
              Experience premium delivery service right to your doorstep
            </p>
          </div>
        </div>
      </section>

      {/* Popular Cities */}
      <section className="fade-in-up">
        <h2 className="text-3xl font-bold text-center mb-xl">Premium Locations</h2>
        <div className="cities-grid">
          {['New York', 'Los Angeles', 'Chicago', 'Houston'].map((city, index) => (
            <Link
              key={city}
              to={`/search/${encodeURIComponent(city)}`}
              className="city-card hover-lift fade-in-scale"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="text-center">
                <h3 className="text-lg font-semibold">{city}</h3>
                <p className="text-sm text-muted mt-sm">
                  Explore luxury dining in {city}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Restaurant Owners */}
      <section className="restaurant-cta fade-in-up">
        <div className="text-center space-y-lg">
          <h2 className="text-3xl font-bold">Partner with LuxeBite</h2>
          <p className="text-muted max-w-2xl mx-auto">
            Join our exclusive platform and connect with discerning diners. 
            Showcase your restaurant, manage your menu, and elevate your dining experience.
          </p>
          <Link to="/manage-restaurant">
            <Button size="lg">Join LuxeBite</Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
