import React from 'react';

const SimpleCheckoutPage = () => {
  console.log('=== SIMPLE CHECKOUT PAGE LOADED ===');
  
  return (
    <div style={{
      backgroundColor: 'white',
      color: 'black',
      padding: '40px',
      minHeight: '100vh'
    }}>
      <h1 style={{ fontSize: '32px', marginBottom: '20px', color: '#333' }}>
        Simple Checkout Page
      </h1>
      
      <div style={{
        backgroundColor: '#f5f5f5',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '20px'
      }}>
        <h2 style={{ fontSize: '20px', marginBottom: '10px', color: '#333' }}>
          Test Content
        </h2>
        <p style={{ color: '#666', lineHeight: '1.5' }}>
          If you can see this page, the routing is working correctly.
          The issue might be with the complex checkout logic.
        </p>
        
        <div style={{ marginTop: '20px' }}>
          <button 
            onClick={() => {
              console.log('Test button clicked');
              alert('Test button works!');
            }}
            style={{
              padding: '12px 24px',
              backgroundColor: '#D4AF37',
              color: 'black',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            Test Button
          </button>
        </div>
      </div>
      
      <div style={{ marginTop: '20px' }}>
        <button 
          onClick={() => window.location.href = '/search'}
          style={{
            padding: '8px 16px',
            backgroundColor: '#666',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Back to Search
        </button>
      </div>
      
      <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        Debug Info:
        <br />- URL: {window.location.href}
        <br />- Timestamp: {new Date().toISOString()}
      </div>
    </div>
  );
};

export default SimpleCheckoutPage;
