import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, query, orderBy, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { Package, Clock, CheckCircle, X, Eye, Edit2 } from 'lucide-react';
import { db } from '../../lib/firebase';
import { Order } from '../../types';
import toast from 'react-hot-toast';

export const OrderManager: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    // Simple query without orderBy to avoid composite index requirement
    const q = query(collection(db, 'orders'));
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
  }, []);

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      const updateData: any = { status };
      if (status === 'completed') {
        updateData.completedAt = new Date();
      }

      await updateDoc(doc(db, 'orders', orderId), updateData);
      toast.success('Sifariş statusu yeniləndi!');
    } catch (error) {
      toast.error('Xəta baş verdi');
      console.error(error);
    }
  };

  const updateAdminNotes = async () => {
    if (!selectedOrder) return;

    try {
      await updateDoc(doc(db, 'orders', selectedOrder.id), {
        adminNotes: adminNotes
      });
      toast.success('Admin qeydi yeniləndi!');
      setSelectedOrder(null);
      setAdminNotes('');
    } catch (error) {
      toast.error('Xəta baş verdi');
      console.error(error);
    }
  };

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
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Sifariş İdarəetməsi</h1>
        <p className="text-gray-600">Müştəri sifarişlərini idarə edin</p>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {orders.map((order, index) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-lg"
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
                    {order.userName} - {order.userEmail}
                  </p>
                  <p className="text-sm text-gray-500">
                    {order.createdAt.toLocaleDateString('az-AZ')} - {order.createdAt.toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                  {getStatusText(order.status)}
                </span>
                <span className="text-lg font-bold text-green-600">
                  ₼{(order.totalAmount || 0).toFixed(2)}
                </span>
                <button
                  onClick={() => {
                    setSelectedOrder(order);
                    setAdminNotes(order.adminNotes || '');
                  }}
                  className="text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Eye className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500 mb-2">Məhsullar</p>
                  <div className="space-y-1">
                    {order.items.map((item, idx) => (
                      <p key={idx} className="text-gray-800">{item.gameName} x{item.quantity} - ₼{(item.price || 0).toFixed(2)}</p>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-2">Status dəyişdir</p>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => updateOrderStatus(order.id, 'processing')}
                      disabled={order.status === 'processing'}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      İşlənir
                    </button>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'completed')}
                      disabled={order.status === 'completed'}
                      className="px-3 py-1 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      Tamamla
                    </button>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'cancelled')}
                      disabled={order.status === 'cancelled'}
                      className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      Ləğv Et
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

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
                  Sifariş #{selectedOrder.id.slice(-6).toUpperCase()}
                </h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Customer Info */}
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Müştəri Məlumatları</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p><strong>Ad:</strong> {selectedOrder.userName}</p>
                    <p><strong>Email:</strong> {selectedOrder.userEmail}</p>
                  </div>
                </div>

                {/* Items */}
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Məhsullar</h3>
                  <div className="space-y-3">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold">{item.gameName}</p>
                            <p className="text-sm text-gray-500">Miqdar: {item.quantity}</p>
                            {item.customerId && (
                              <p className="text-sm text-blue-600 font-medium">Müştəri ID: {item.customerId}</p>
                            )}
                          </div>
                          <p className="font-bold text-green-600">₼{(item.price || 0).toFixed(2)}</p>
                        </div>
                        {item.accountDetails && item.accountDetails !== 'null' && (
                          <div className="mt-2 p-3 bg-blue-50 rounded border-l-4 border-blue-400">
                            <p className="text-sm font-semibold text-blue-800 mb-1">Hesab Məlumatları:</p>
                            <p className="text-sm text-blue-700 whitespace-pre-line">{item.accountDetails}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Admin Notes */}
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Admin Qeydi</h3>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={4}
                    placeholder="Müştəriyə göndəriləcək əlavə məlumatlar..."
                  />
                  <button
                    onClick={updateAdminNotes}
                    className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Qeydi Yenilə</span>
                  </button>
                </div>

                {/* Total */}
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <p className="text-lg font-bold text-gray-800">Ümumi məbləğ</p>
                    <p className="text-2xl font-bold text-green-600">₼{(selectedOrder.totalAmount || 0).toFixed(2)}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* No Orders */}
      {orders.length === 0 && (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">Hələ ki sifariş yoxdur</h3>
          <p className="text-gray-500">Müştərilər sifariş verdikdə burada görünəcək</p>
        </div>
      )}
    </div>
  );
};