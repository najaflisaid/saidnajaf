import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { Package, Clock, CheckCircle, X, Eye } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { Order } from '../types';

export const OrdersPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!currentUser) return;

    // Simple query without orderBy to avoid composite index requirement
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        completedAt: doc.data().completedAt?.toDate(),
        totalAmount: doc.data().totalAmount || 0,
        items: doc.data().items || []
      })) as Order[];
      
      // Sort orders by createdAt in memory instead of using Firestore orderBy
      const sortedOrders = ordersData.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setOrders(sortedOrders);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'processing': return 'text-blue-600 bg-blue-50';
      case 'completed': return 'text-green-600 bg-green-50';
      case 'cancelled': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Gözləyir';
      case 'processing': return 'İşlənir';
      case 'completed': return 'Tamamlandı';
      case 'cancelled': return 'Ləğv edildi';
      default: return 'Bilinmir';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5" />;
      case 'processing': return <Package className="w-5 h-5" />;
      case 'completed': return <CheckCircle className="w-5 h-5" />;
      case 'cancelled': return <X className="w-5 h-5" />;
      default: return <Package className="w-5 h-5" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Sifarişlərim</h1>
          <p className="text-gray-600">Bütün sifarişlərinizi buradan izləyə bilərsiniz. Sifarişinizin məlumatlarını görmək üçün göz işarəsinə basın</p>
        </motion.div>

        {/* Orders List */}
        {orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">Hələ ki sifarişiniz yoxdur</h3>
            <p className="text-gray-500 mb-6">İlk sifarişinizi vermək üçün Məhsullara baxın</p>
            <a
              href="/games"
              className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors"
            >
              <Package className="w-5 h-5" />
              <span>Məhsullara Bax</span>
            </a>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {orders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4">
                  <div className="flex items-center space-x-4 mb-4 lg:mb-0">
                    <div className={`p-2 rounded-full ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        Sifariş #{order.id.slice(-6).toUpperCase()}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {order.createdAt.toLocaleDateString('az-AZ')} - {order.createdAt.toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Məhsullar</p>
                      <div className="space-y-1">
                        {order.items.map((item, idx) => (
                          <p key={idx} className="text-gray-800">{item.gameName} x{item.quantity}</p>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Ümumi məbləğ</p>
                      <p className="text-2xl font-bold text-green-600">₼{(order.totalAmount || 0).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Order Detail Modal */}
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">
                    Sifariş Detalları #{selectedOrder.id.slice(-6).toUpperCase()}
                  </h2>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Status */}
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${getStatusColor(selectedOrder.status)}`}>
                      {getStatusIcon(selectedOrder.status)}
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <p className="font-semibold text-gray-800">{getStatusText(selectedOrder.status)}</p>
                    </div>
                  </div>

                  {/* Order Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Sifariş tarixi</p>
                      <p className="font-semibold text-gray-800">
                        {selectedOrder.createdAt.toLocaleDateString('az-AZ')} {selectedOrder.createdAt.toLocaleTimeString('az-AZ')}
                      </p>
                    </div>
                    {selectedOrder.completedAt && (
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Tamamlanma tarixi</p>
                        <p className="font-semibold text-gray-800">
                          {selectedOrder.completedAt.toLocaleDateString('az-AZ')} {selectedOrder.completedAt.toLocaleTimeString('az-AZ')}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Items */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Məhsullar</h3>
                    <div className="space-y-3">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-semibold text-gray-800">{item.gameName}</p>
                            <p className="text-sm text-gray-500">Miqdar: {item.quantity}</p>
                            {item.customerId && (
                              <p className="text-sm text-blue-600 font-medium">ID: {item.customerId}</p>
                            )}
                          </div>
                          <p className="font-bold text-green-600">₼{(item.price || 0).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <p className="text-lg font-bold text-gray-800">Ümumi məbləğ</p>
                      <p className="text-2xl font-bold text-green-600">₼{(selectedOrder.totalAmount || 0).toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Admin Notes */}
                  {selectedOrder.adminNotes && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-500 mb-1">Sifariş məlumatı</p>
                      <p className="text-gray-800">{selectedOrder.adminNotes}</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};