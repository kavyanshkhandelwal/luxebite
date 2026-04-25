import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './layouts/Layout';
import HomePage from './pages/HomePage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import UserProfilePage from './pages/UserProfilePage';
import ProtectedRoute from './auth/ProtectedRoute';
import ManageRestaurantPage from './pages/ManageRestaurantPage';
import SearchPage from './pages/SearchPage';
import DetailPage from './pages/DetailPage';
import CheckoutPage from './pages/CheckoutPage';
import SimpleCheckoutPage from './pages/SimpleCheckoutPage';
import OrderStatusPage from './pages/OrderStatusPage';

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Layout showHero>
            <HomePage />
          </Layout>
        }
      />
      <Route path="/auth-callback" element={<AuthCallbackPage />} />
      
      {/* Test routes outside ProtectedRoute */}
      <Route path="/test-profile" element={<UserProfilePage />} />
      <Route path="/test-restaurant" element={<ManageRestaurantPage />} />
      
      {/* Plain HTML test route */}
      <Route 
        path="/test-html" 
        element={
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'yellow',
            color: 'black',
            fontSize: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999999
          }}>
            PLAIN HTML TEST - If you see this, CSS works but React has issues
          </div>
        } 
      />
      
      {/* Test checkout routes outside ProtectedRoute */}
      <Route path="/test-checkout" element={<CheckoutPage />} />
      <Route path="/simple-checkout" element={<SimpleCheckoutPage />} />
      
      <Route
        path="/search/:city"
        element={
          <Layout showHero={false}>
            <SearchPage />
          </Layout>
        }
      />
      <Route
        path="/detail/:restaurantId"
        element={
          <Layout showHero={false}>
            <DetailPage />
          </Layout>
        }
      />
      {/* Temporarily bypass ProtectedRoute for testing */}
        <Route
          path="/order-status"
          element={
            <Layout>
              <OrderStatusPage />
            </Layout>
          }
        />
        <Route
          path="/user-profile"
          element={<UserProfilePage />}
        />
        <Route
          path="/manage-restaurant"
          element={<ManageRestaurantPage />}
        />
        <Route
          path="/checkout"
          element={<CheckoutPage />}
        />
        <Route
          path="/order-status"
          element={
            <Layout>
              <OrderStatusPage />
            </Layout>
          }
        />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default AppRoutes;
