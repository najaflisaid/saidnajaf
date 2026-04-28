import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { GamesPage } from './components/GamesPage';
import { GameDetailPage } from './components/GameDetailPage';
import { Profile } from './components/Profile';
import { BalancePage } from './components/BalancePage';
import { OrdersPage } from './components/OrdersPage';
import { CartPage } from './components/CartPage';
import { CategoriesPage } from './components/CategoriesPage';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CategoryManager } from './components/admin/CategoryManager';
import { GameManager } from './components/admin/GameManager';
import { UserManager } from './components/admin/UserManager';
import { OrderManager } from './components/admin/OrderManager';
import { BalanceRequestManager } from './components/admin/BalanceRequestManager';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ 
  children, 
  adminOnly = false 
}) => {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && userProfile?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          {/* HashRouter istifadə edirik ki, refresh zamanı 404 verməsin */}
          <Router>
            <div className="App">
              <Header />
              <main>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/games" element={<GamesPage />} />
                  <Route path="/game/:id" element={<GameDetailPage />} />
                  <Route path="/category/:id" element={<GamesPage />} />
                  <Route path="/login" element={<LoginForm />} />
                  <Route path="/register" element={<RegisterForm />} />

                  {/* Protected Routes */}
                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } />
                  <Route path="/balance" element={
                    <ProtectedRoute>
                      <BalancePage />
                    </ProtectedRoute>
                  } />
                  <Route path="/orders" element={
                    <ProtectedRoute>
                      <OrdersPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/cart" element={
                    <ProtectedRoute>
                      <CartPage />
                    </ProtectedRoute>
                  } />
                  
                  {/* Admin Routes */}
                  <Route path="/admin" element={
                    <ProtectedRoute adminOnly>
                      <AdminLayout>
                        <AdminDashboard />
                      </AdminLayout>
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/categories" element={
                    <ProtectedRoute adminOnly>
                      <AdminLayout>
                        <CategoryManager />
                      </AdminLayout>
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/games" element={
                    <ProtectedRoute adminOnly>
                      <AdminLayout>
                        <GameManager />
                      </AdminLayout>
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/users" element={
                    <ProtectedRoute adminOnly>
                      <AdminLayout>
                        <UserManager />
                      </AdminLayout>
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/orders" element={
                    <ProtectedRoute adminOnly>
                      <AdminLayout>
                        <OrderManager />
                      </AdminLayout>
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/balance" element={
                    <ProtectedRoute adminOnly>
                      <AdminLayout>
                        <BalanceRequestManager />
                      </AdminLayout>
                    </ProtectedRoute>
                  } />
                </Routes>
              </main>
              <Toaster position="top-right" />
              <ThemeToggle />
            </div>
          </Router>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
