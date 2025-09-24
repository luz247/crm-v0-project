import React, { useEffect } from 'react';
import LoginRoutes from 'routes/LoginRoutes';
import MainRoutes from 'routes/MainRoutes';
import { useAuthStore } from 'hooks/useAuthStore';
import { Route, Routes, Navigate } from 'react-router-dom';

export const AppRoutes = () => {
  const { isLoggedIn, isInitialized, loginInicialize } = useAuthStore();
  
  useEffect(() => {
   
    loginInicialize() // Depuración

  
  }, []);
  
  return (
    <Routes>
      {!isLoggedIn ? (
        <>
          <Route path="/*" element={<LoginRoutes />} />

        </>
      ) : (
        <Route path="/*" element={<MainRoutes />} />
      )}
    </Routes>
  );
};
