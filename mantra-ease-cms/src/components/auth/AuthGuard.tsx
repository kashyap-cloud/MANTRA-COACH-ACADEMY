import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://platform.mantracare.com/mantracoach_api/api";

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const performHandshake = async () => {
      const searchParams = new URLSearchParams(window.location.search);
      const token = searchParams.get('token');
      const storedUserId = sessionStorage.getItem('user_id');

      if (storedUserId) {
        setIsAuthenticated(true);
        setIsLoading(false);
        return;
      }

      if (token) {
        try {
          console.log(`[CMS AuthGuard] Handshake started for token: ${token.substring(0, 8)}...`);
          const response = await fetch(`${API_BASE_URL}/user/user-info`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token })
          });

          if (response.ok) {
            const data = await response.json();
            console.log(`[CMS AuthGuard] Handshake success. User ID: ${data.user_id}`);
            sessionStorage.setItem('user_id', data.user_id);
            
            // Clean URL
            const url = new URL(window.location.href);
            url.searchParams.delete('token');
            window.history.replaceState({}, '', url.pathname + url.search);
            
            setIsAuthenticated(true);
          } else {
            console.error(`[CMS AuthGuard] Handshake failed. Status: ${response.status}`);
            window.location.href = '/token';
          }
        } catch (error) {
          console.error("[CMS AuthGuard] Handshake exception:", error);
          window.location.href = '/token';
        }
      } else {
        window.location.href = '/token';
      }
      setIsLoading(false);
    };

    performHandshake();
  }, [location]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col items-center justify-center z-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <h2 className="text-xl font-semibold animate-pulse text-muted-foreground">Loading the CMS</h2>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return <>{children}</>;
};
