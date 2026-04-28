import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, query, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { Wallet, Clock, CheckCircle, X, Eye, User } from 'lucide-react';
import { db } from '../../lib/firebase';
import { BalanceRequest } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

export const BalanceRequestManager: React.FC = () => {
  const [requests, setRequests] = useState<BalanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<BalanceRequest | null>(null);
  const { updateUserBalance } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'balanceRequests'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const requestsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        amount: doc.data().amount || 0,
        createdAt: doc.data().createdAt || { seconds: Date.now() / 1000 }
      })) as BalanceRequest[];
      
      // Sort by createdAt in memory
      const sortedRequests = requestsData.sort((a, b) => 
        new Date((b.createdAt?.seconds || 0) * 1000).getTime() - 
        new Date((a.createdAt?.seconds || 0) * 1000).getTime()
      );
      setRequests(sortedRequests);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateRequestStatus = async (requestId: string, status: BalanceRequest['status'], userId?: string, amount?: number) => {
    try {
      const updateData: any = { 
        status,
        processedAt: new Date()
      };

      await updateDoc(doc(db, 'balanceRequests', requestId), updateData);
      
      if (status === 'completed' && userId && amount) {
        // Get current user balance and add the requested amount
        const userDoc = await import('firebase/firestore').then(({ getDoc, doc }) => 
          getDoc(doc(db, 'users', userId))
        );
        
        if (userDoc.exists()) {
          const currentBalance = userDoc.data().balance || 0;
          await updateUserBalance(userId, currentBalance + amount);
        }
      }
      
      toast.success(`Sorğu ${status === 'completed' ? 'təsdiqləndi' : 'rədd edildi'}!`);
    } catch (error) {
      toast.error('Xəta baş verdi');
      console.error(error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'completed': return 'text-green-600 bg-green-50';
      case 'rejected': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Gözləyir';
      case 'completed': return 'Təsdiqləndi';
      case 'rejected': return 'Rədd edildi';
      default: return 'Bilinmir';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5" />;
      case 'completed': return <CheckCircle className="w-5 h-5" />;
      case 'rejected': return <X className="w-5 h-5" />;
      default: return <Wallet className="w-5 h-5" />;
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
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Balans Sorğuları</h1>
        <p className="text-gray-600">Müştərilərin balans artırma sorğularını idarə edin</p>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {requests.map((request, index) => (
          <motion.div
            key={request.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-lg"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4">
              <div className="flex items-center space-x-4 mb-4 lg:mb-0">
                <div className={`p-2 rounded-full ${getStatusColor(request.status)}`}>
                  {getStatusIcon(request.status)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">
                    Sorğu #{request.id.slice(-6).toUpperCase()}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {request.userEmail}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date((request.createdAt?.seconds || Date.now() / 1000) * 1000).toLocaleDateString('az-AZ')} - {new Date((request.createdAt?.seconds || Date.now() / 1000) * 1000).toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(request.status)}`}>
                  {getStatusText(request.status)}
                </span>
                <span className="text-lg font-bold text-green-600">
                  ₼{(request.amount || 0).toFixed(2)}
                </span>
                <button
                  onClick={() => setSelectedRequest(request)}
                  className="text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Eye className="w-5 h-5" />
                </button>
              </div>
            </div>

            {request.status === 'pending' && (
              <div className="border-t pt-4">
                <div className="flex space-x-2">
                  <button
                    onClick={() => updateRequestStatus(request.id, 'completed', request.userId, request.amount)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors"
                  >
                    Təsdiqlə
                  </button>
                  <button
                    onClick={() => updateRequestStatus(request.id, 'rejected')}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors"
                  >
                    Rədd Et
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Request Detail Modal */}
      {selectedRequest && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl max-w-md w-full"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  Sorğu Detalları
                </h2>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Müştəri</p>
                    <p className="font-semibold text-gray-800">{selectedRequest.userEmail}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Wallet className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Məbləğ</p>
                    <p className="text-2xl font-bold text-green-600">₼{(selectedRequest.amount || 0).toFixed(2)}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${getStatusColor(selectedRequest.status)}`}>
                    {getStatusIcon(selectedRequest.status)}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="font-semibold text-gray-800">{getStatusText(selectedRequest.status)}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-1">Sorğu tarixi</p>
                  <p className="font-semibold text-gray-800">
                    {new Date((selectedRequest.createdAt?.seconds || Date.now() / 1000) * 1000).toLocaleDateString('az-AZ')} {new Date((selectedRequest.createdAt?.seconds || Date.now() / 1000) * 1000).toLocaleTimeString('az-AZ')}
                  </p>
                </div>

                {selectedRequest.processedAt && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">İşlənmə tarixi</p>
                    <p className="font-semibold text-gray-800">
                      {selectedRequest.processedAt.toLocaleDateString('az-AZ')} {selectedRequest.processedAt.toLocaleTimeString('az-AZ')}
                    </p>
                  </div>
                )}
              </div>

              {selectedRequest.status === 'pending' && (
                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={() => {
                      updateRequestStatus(selectedRequest.id, 'completed', selectedRequest.userId, selectedRequest.amount);
                      setSelectedRequest(null);
                    }}
                    className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors"
                  >
                    Təsdiqlə
                  </button>
                  <button
                    onClick={() => {
                      updateRequestStatus(selectedRequest.id, 'rejected');
                      setSelectedRequest(null);
                    }}
                    className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition-colors"
                  >
                    Rədd Et
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* No Requests */}
      {requests.length === 0 && (
        <div className="text-center py-16">
          <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">Hələ ki balans sorğusu yoxdur</h3>
          <p className="text-gray-500">Müştərilər balans artırma sorğusu verdikdə burada görünəcək</p>
        </div>
      )}
    </div>
  );
};