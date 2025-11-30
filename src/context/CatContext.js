import React, { createContext, useContext } from 'react';

// Create the context
const CatContext = createContext();

// Custom hook to use the context
export const useCatContext = () => {
  const context = useContext(CatContext);
  if (!context) {
    throw new Error('useCatContext must be used within a CatProvider');
  }
  return context;
};

// Provider component
export const CatProvider = ({ children }) => {
  // This will be populated with all our hooks and state
  const contextValue = {
    // Placeholder - will be populated in App.js with all hooks
  };

  return (
    <CatContext.Provider value={contextValue}>
      {children}
    </CatContext.Provider>
  );
};

// Export for potential usage
export default CatContext;