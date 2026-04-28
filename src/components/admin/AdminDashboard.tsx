import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
import { 
  Users, 
  Package, 
  ShoppingCart, 
  DollarSign,
  TrendingUp,
  Clock
} from 'lucide-react';
import { db } from '../../lib/firebase';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalGames: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    pendingBalanceRequests: 0
  });

  useEffect(() => {
    // Users count
    const usersQuery = query(collection(db, 'users'));
    const unsubscribeUsers = onSnapshot(usersQuery, (snapshot) => {
      setStats(prev => ({ ...prev, totalUsers: snapshot.size }));
    });

    // Games count
    const gamesQuery = query(collection(db, 'games'));
    const unsubscribeGames = onSnapshot(gamesQuery, (snapshot) => {
      setStats(prev => ({ ...prev, totalGames: snapshot.size }));
    });

    // Orders
    const ordersQuery = query(collection(db, 'orders'));
    const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
      const orders = snapshot.docs.map(doc => doc.data());
      const totalOrders = orders.length;
      const pendingOrders = orders.filter(order => order.status === 'pending').length;
      const totalRevenue = orders
        .filter(order => order.status === 'completed')
        .reduce((sum, order) => sum + order.totalAmount, 0);

      setStats(prev => ({ 
        ...prev, 
        totalOrders, 
        pendingOrders, 
        totalRevenue 
      }));
    });

    // Balance requests
    const balanceQuery = query(
      collection(db, 'balanceRequests'),
      where('status', '==', 'pending')
    );
    const unsubscribeBalance = onSnapshot(balanceQuery, (snapshot) => {
      setStats(prev => ({ ...prev, pendingBalanceRequests: snapshot.size }));
    });

    return () => {
      unsubscribeUsers();
      unsubscribeGames();
      unsubscribeOrders();
      unsubscribeBalance();
    };
  }, []);

  const statCards = [
    {
      title: 'Ümumi İstifadəçilər',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'Ümumi Məhsullar',
      value: stats.totalGames,
      icon: Package,
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      title: 'Ümumi Sifarişlər',
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    },
    {
      title: 'Gözləyən Sifarişlər',
      value: stats.pendingOrders,
      icon: Clock,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600'
    },
    {
      title: 'Ümumi Gəlir',
      value: `₼${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-600'
    },
    {
      title: 'Balans Sorğuları',
      value: stats.pendingBalanceRequests,
      icon: TrendingUp,
      color: 'bg-red-500',
      textColor: 'text-red-600'
    }
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Saytın ümumi statistikası</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-6 rounded-2xl shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">{card.title}</p>
                  <p className={`text-2xl font-bold ${card.textColor}`}>
                    {card.value}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${card.color} bg-opacity-10`}>
                  <Icon className={`w-6 h-6 ${card.textColor}`} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};