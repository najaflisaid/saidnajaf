import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, query, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { Search, Edit2, Wallet, Mail, User, Calendar } from 'lucide-react';
import { db } from '../../lib/firebase';
import { User as UserType } from '../../types';
import toast from 'react-hot-toast';

export const UserManager: React.FC = () => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [newBalance, setNewBalance] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        balance: doc.data().balance || 0,
        createdAt: doc.data().createdAt || { seconds: Date.now() / 1000 }
      })) as UserType[];
      
      setUsers(usersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredUsers = users.filter(user => 
    (user.name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.email ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateBalance = async () => {
    if (!editingUser || !newBalance) return;

    try {
      const balance = parseFloat(newBalance);
      await updateDoc(doc(db, 'users', editingUser.id), {
        balance: balance
      });
      
      toast.success('Balans yeniləndi!');
      setEditingUser(null);
      setNewBalance('');
    } catch (error) {
      toast.error('Xəta baş verdi');
      console.error(error);
    }
  };

  const handleEditBalance = (user: UserType) => {
    setEditingUser(user);
    setNewBalance(user.balance.toString());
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
        <h1 className="text-3xl font-bold text-gray-800 mb-2">İstifadəçi İdarəetməsi</h1>
        <p className="text-gray-600">Müştəriləri idarə edin və balanslarını yeniləyin</p>
      </div>

      {/* Search */}
      <div className="bg-white p-6 rounded-2xl shadow-lg mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="İstifadəçi axtarın (ad və ya email)..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Users List */}
      <div className="space-y-4">
        {filteredUsers.map((user, index) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-lg"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{user.name}</h3>
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <Mail className="w-4 h-4" />
                    <span>{user.email}</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-500">Balans</p>
                <p className="text-xl font-bold text-green-600">₼{(user.balance || 0).toFixed(2)}</p>
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-500">Rol</p>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  user.role === 'admin' 
                    ? 'bg-purple-100 text-purple-800' 
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {user.role === 'admin' ? 'Admin' : 'Müştəri'}
                </span>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 text-sm text-gray-500 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date((user.createdAt?.seconds || Date.now() / 1000) * 1000).toLocaleDateString('az-AZ')}</span>
                </div>
                <button
                  onClick={() => handleEditBalance(user)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center space-x-1 mx-auto"
                >
                  <Edit2 className="w-4 h-4" />
                  <span>Balansı Düzəlt</span>
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Edit Balance Modal */}
      {editingUser && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-8 rounded-2xl max-w-md w-full"
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Balansı Yenilə</h3>
            
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">{editingUser.name}</h4>
                  <p className="text-sm text-gray-500">{editingUser.email}</p>
                </div>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-500">Cari balans</p>
                <p className="text-2xl font-bold text-green-600">₼{(editingUser.balance || 0).toFixed(2)}</p>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Yeni balans</label>
                <div className="relative">
                  <Wallet className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    step="0.01"
                    value={newBalance}
                    onChange={(e) => setNewBalance(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Yeni balans daxil edin..."
                  />
                </div>
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={handleUpdateBalance}
                className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors"
              >
                Yenilə
              </button>
              <button
                onClick={() => {
                  setEditingUser(null);
                  setNewBalance('');
                }}
                className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-400 transition-colors"
              >
                Ləğv Et
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* No Results */}
      {filteredUsers.length === 0 && (
        <div className="text-center py-16">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">İstifadəçi tapılmadı</h3>
          <p className="text-gray-500">Axtarış kriteriyalarınızı dəyişdirməyi cəhd edin</p>
        </div>
      )}
    </div>
  );
};