import React, { useEffect, useRef, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import { createCurrentUser } from '../api/userApi';
import { jwtDecode } from 'jwt-decode';

const AuthCallbackPage = () => {
  const { handleRedirectCallback, getAccessTokenSilently, user, isAuthenticated, isLoading, getIdTokenClaims } = useAuth0();
  const navigate = useNavigate();
  const hasHandledCallback = useRef(false);
  const [fallbackUser, setFallbackUser] = useState(null);

  useEffect(() => {
    const handleAuth = async () => {
      // Prevent double execution
      if (hasHandledCallback.current) {
        console.log('Auth callback already handled, skipping...');
        return;
      }
      
      // Wait for loading to complete
      if (isLoading) {
        console.log('Auth0 still loading, waiting...');
        return;
      }
      
      hasHandledCallback.current = true;
      console.log('Starting handleRedirectCallback...');
      console.log('isLoading:', isLoading);
      console.log('isAuthenticated:', isAuthenticated);
      console.log('user object:', user);
      
      try {
        // Handle the Auth0 redirect
        await handleRedirectCallback();
        console.log('Auth0 redirect handled successfully');
      } catch (error) {
        console.error('Error in handleRedirectCallback:', error);
        
        // Bypass 'Invalid state' error if user object is available
        if (error.message && error.message.includes('Invalid state')) {
          console.log('Bypassing Invalid state error');
        } else {
          console.error('Non-Invalid state error occurred:', error);
        }
      }
      
      // Wait a bit for user data to populate
      await new Promise(resolve => setTimeout(resolve, 500));
      
      let userData = user;
      
      // Fallback: Try to get user data from ID token if user object is still undefined
      if (!userData && isAuthenticated) {
        console.log('User object undefined, trying fallback methods...');
        
        try {
          // Method 1: Get ID token claims
          const idTokenClaims = await getIdTokenClaims();
          if (idTokenClaims) {
            console.log('ID Token Claims:', idTokenClaims);
            userData = {
              email: idTokenClaims.email,
              name: idTokenClaims.name || idTokenClaims.nickname || 'User',
              nickname: idTokenClaims.nickname,
              sub: idTokenClaims.sub
            };
            setFallbackUser(userData);
            console.log('User data from ID token:', userData);
          }
        } catch (claimsError) {
          console.error('Error getting ID token claims:', claimsError);
        }
        
        // Method 2: Try to decode access token as fallback
        if (!userData) {
          try {
            const accessToken = await getAccessTokenSilently();
            if (accessToken) {
              const decodedToken = jwtDecode(accessToken);
              console.log('Decoded access token:', decodedToken);
              userData = {
                email: decodedToken.email || decodedToken.sub,
                name: decodedToken.name || decodedToken.nickname || 'User',
                nickname: decodedToken.nickname,
                sub: decodedToken.sub
              };
              setFallbackUser(userData);
              console.log('User data from access token:', userData);
            }
          } catch (decodeError) {
            console.error('Error decoding access token:', decodeError);
          }
        }
      }
      
      console.log('Final user data to use:', userData);
      
      if (!userData || !isAuthenticated) {
        console.error('No user data available after all attempts');
        setTimeout(() => navigate('/'), 2000);
        return;
      }
      
      try {
        // Get access token
        const accessToken = await getAccessTokenSilently();
        console.log('Access token obtained successfully');
        
        // Create user in backend
        const userPayload = {
          email: userData.email,
          name: userData.name || userData.nickname || 'User',
          addressLine1: '',
          city: '',
          country: '',
        };
        
        console.log('=== BACKEND REQUEST DETAILS ===');
        console.log('URL:', 'POST /api/my/user');
        console.log('Headers:', {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken.substring(0, 20)}...`
        });
        console.log('Request Body JSON:', JSON.stringify(userPayload, null, 2));
        console.log('=== END REQUEST DETAILS ===');
        
        try {
          const createdUser = await createCurrentUser(userPayload, accessToken);
          console.log('User created successfully:', createdUser);
        } catch (userError) {
          console.error('Error creating user in backend:', userError);
          console.error('Error response:', userError.response?.data);
          // User might already exist, continue anyway
          if (userError.message && !userError.message.includes('already exists')) {
            console.error('Unexpected user creation error:', userError);
          }
        }
        
        // Navigate to home after a short delay to ensure logs are visible
        setTimeout(() => {
          navigate('/');
        }, 2000);
        
      } catch (tokenError) {
        console.error('Error getting access token:', tokenError);
        setTimeout(() => navigate('/'), 2000);
      }
    };

    handleAuth();
  }, [handleRedirectCallback, getAccessTokenSilently, user, isAuthenticated, isLoading, getIdTokenClaims, navigate]);

  return (
    <div className="flex justify-center items-center h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-lg">Completing authentication...</p>
      </div>
    </div>
  );
};

export default AuthCallbackPage;
