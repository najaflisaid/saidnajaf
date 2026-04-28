import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Calendar, Wallet, Edit2, Save, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import toast from 'react-hot-toast';

export const Profile: React.FC = () => {
  const { userProfile, currentUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(userProfile?.name || '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!currentUser || !userProfile) return;

    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        name: editedName
      });
      toast.success('Profil uğurla yeniləndi!');
      setIsEditing(false);
    } catch (error) {
      toast.error('Profil yenilənərkən xəta baş verdi');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditedName(userProfile?.name || '');
    setIsEditing(false);
  };

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Profil</h1>
          <p className="text-gray-600">Hesab məlumatlarınızı idarə edin</p>
        </motion.div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-8"
        >
          {/* Avatar Section */}
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">{userProfile.name}</h2>
            <p className="text-gray-600">{userProfile.email}</p>
          </div>

          {/* Profile Information */}
          <div className="space-y-6">
            {/* Name */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Ad və Soyad</p>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      className="text-lg font-semibold text-gray-800 bg-white border border-gray-300 rounded-lg px-3 py-1 mt-1"
                    />
                  ) : (
                    <p className="text-lg font-semibold text-gray-800">{userProfile.name}</p>
                  )}
                </div>
              </div>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Email */}
            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
              <Mail className="w-5 h-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="text-lg font-semibold text-gray-800">{userProfile.email}</p>
              </div>
            </div>

            {/* Balance */}
            <div className="flex items-center space-x-3 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl">
              <Wallet className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">Balans</p>
                <p className="text-2xl font-bold text-green-600">₼{userProfile.balance.toFixed(2)}</p>
              </div>
            </div>

            {/* Registration Date */}
            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
              <Calendar className="w-5 h-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Qeydiyyat tarixi</p>
                <p className="text-lg font-semibold text-gray-800">
                  {new Date(userProfile.createdAt.seconds * 1000).toLocaleDateString('az-AZ')}
                </p>
              </div>
            </div>

            {/* Role */}
            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
              <div className={`w-3 h-3 rounded-full ${
                userProfile.role === 'admin' ? 'bg-purple-500' : 'bg-blue-500'
              }`}></div>
              <div>
                <p className="text-sm text-gray-500">Rol</p>
                <p className="text-lg font-semibold text-gray-800 capitalize">
                  {userProfile.role === 'admin' ? 'Administrator' : 'Müştəri'}
                </p>
              </div>
            </div>
          </div>

          {/* Edit Actions */}
          {isEditing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex space-x-4 mt-8"
            >
              <button
                onClick={handleSave}
                disabled={loading}
                className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <Save className="w-5 h-5" />
                <span>{loading ? 'Saxlanılır...' : 'Saxla'}</span>
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-400 transition-colors flex items-center justify-center space-x-2"
              >
                <X className="w-5 h-5" />
                <span>Ləğv et</span>
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};