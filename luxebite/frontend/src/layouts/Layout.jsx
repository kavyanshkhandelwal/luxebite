import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { Button } from '../components/ui/button';

const Layout = ({ children, showHero = false }) => {
  const { user, loginWithRedirect, logout, isAuthenticated } = useAuth0();

  return (
    <div className="min-h-screen bg-primary">
      {/* Fixed Navbar */}
      <header className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-logo">
            LuxeBite
          </Link>
          
          <nav className="navbar-nav">
            {isAuthenticated ? (
              <>
                <Link 
                  to="/user-profile" 
                  className="navbar-link"
                >
                  Profile
                </Link>
                <Link 
                  to="/manage-restaurant" 
                  className="navbar-link"
                >
                  My Restaurant
                </Link>
                <Link 
                  to="/test-checkout" 
                  className="navbar-link"
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '4px',
                    backgroundColor: '#D4AF37',
                    color: 'black',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    textDecoration: 'none',
                    fontWeight: 'bold'
                  }}
                >
                  🛒 Cart
                </Link>
                <Button 
                  variant="outline" 
                  onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
                >
                  Logout
                </Button>
              </>
            ) : (
              <Button onClick={() => loginWithRedirect()}>
                Login
              </Button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content with Navbar Padding */}
      <div className="main-content-with-navbar">
        {/* Hero Section */}
        {showHero && (
          <section className="hero-section">
            <div className="container text-center">
              <h1 className="text-4xl md:text-6xl font-bold mb-lg">
                Experience Premium Dining with LuxeBite
              </h1>
              <p className="text-xl mb-xl">
                Discover exquisite cuisine from the finest restaurants, delivered with elegance
              </p>
              <Link to="/search/New York">
                <Button size="lg" variant="secondary">
                  Explore Restaurants
                </Button>
              </Link>
            </div>
          </section>
        )}

        {/* Page Content */}
        <main className="container p-xl">
          {children}
        </main>

        {/* Footer */}
        <footer className="border border-border bg-secondary mt-2xl">
          <div className="container p-xl">
            <div className="text-center text-muted">
              <p>&copy; 2024 LuxeBite. Premium Food Ordering Experience.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Layout;
