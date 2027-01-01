import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { PortfolioProvider } from './context/PortfolioContext';
import PublicPortfolio from './pages/PublicPortfolio';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <PortfolioProvider>
          <Routes>
            <Route path="/" element={<PublicPortfolio />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<PublicPortfolio />} />
          </Routes>
        </PortfolioProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
