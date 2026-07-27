import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

// Mock the API module before importing components that use it
vi.mock('../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } } },
  errMsg: (e) => e?.message || 'error',
}));

import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from '../components/common/ProtectedRoute';
import api from '../services/api';

function renderWithAuth(initialPath = '/dashboard') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <div>Secret Dashboard</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('redirects unauthenticated users to /login', async () => {
    renderWithAuth();
    await waitFor(() => {
      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });
    expect(screen.queryByText('Secret Dashboard')).not.toBeInTheDocument();
  });

  it('renders the protected page for a valid session', async () => {
    localStorage.setItem('ec-token', 'valid-token');
    api.get.mockResolvedValueOnce({
      data: { user: { id: 1, name: 'Demo', email: 'demo@x.com', role: 'user' } },
    });
    renderWithAuth();
    await waitFor(() => {
      expect(screen.getByText('Secret Dashboard')).toBeInTheDocument();
    });
  });
});
