// src/components/Highlight.jsx
import React from 'react';

export default function Highlight({ children, color = '#0af' }) {
  return (
    <span style={{
      backgroundColor: color,
      color: '#fff',
      padding: '0.2rem 0.4rem',
      borderRadius: '4px',
    }}>
      {children}
    </span>
  );
}