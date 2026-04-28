import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Save, X, ArrowUp, ArrowDown } from 'lucide-react';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useCategories } from '../../hooks/useCategories';
import { Category } from '../../types';
import toast from 'react-hot-toast';

export const CategoryManager: React.FC = () => {
  const { categories, loading } = useCategories();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    order: 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingCategory) {
        await updateDoc(doc(db, 'categories', editingCategory.id), {
          ...formData,
          order: parseInt(formData.order.toString()) || 0,
          updatedAt: new Date()
        });
        toast.success('Kateqoriya yeniləndi!');
        setEditingCategory(null);
      } else {
        await addDoc(collection(db, 'categories'), {
          ...formData,
          order: parseInt(formData.order.toString()) || 0,
          createdAt: new Date()
        });
        toast.success('Kateqoriya əlavə edildi!');
        setShowAddForm(false);
      }
      
      setFormData({ name: '', description: '', image: '', order: 0 });
    } catch (error) {
      toast.error('Xəta baş verdi');
      console.error(error);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description,
      image: category.image,
      order: (category as any).order || 0
    });
  };

  const handleDelete = async (categoryId: string) => {
    if (window.confirm('Bu kateqoriyanı silmək istədiyinizə əminsiniz?')) {
      try {
        await deleteDoc(doc(db, 'categories', categoryId));
        toast.success('Kateqoriya silindi!');
      } catch (error) {
        toast.error('Xəta baş verdi');
        console.error(error);
      }
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', image: '', order: 0 });
    setShowAddForm(false);
    setEditingCategory(null);
  };

  const updateOrder = async (categoryId: string, newOrder: number) => {
    try {
      await updateDoc(doc(db, 'categories', categoryId), {
        order: newOrder,
        updatedAt: new Date()
      });
      toast.success('Sıralama yeniləndi!');
    } catch (error) {
      toast.error('Xəta baş verdi');
      console.error(error);
    }
  };

  // Sort categories by order
  const sortedCategories = [...categories].sort((a, b) => {
    const orderA = (a as any).order || 0;
    const orderB = (b as any).order || 0;
    return orderA - orderB;
  });
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Kateqoriya İdarəetməsi</h1>
          <p className="text-gray-600">Rəqəmsal kateqoriyalarını idarə edin</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Yeni Kateqoriya</span>
        </button>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingCategory) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-lg mb-8"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            {editingCategory ? 'Kateqoriyanı Düzəlt' : 'Yeni Kateqoriya Əlavə Et'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Ad</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Təsvir</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Şəkil URL</label>
              <input
                type="url"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Sıralama (0-100)</label>
              <input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
                min="0"
                max="100"
              />
            </div>
            <div className="flex space-x-4">
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <Save className="w-5 h-5" />
                <span>{editingCategory ? 'Yenilə' : 'Əlavə Et'}</span>
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-300 text-gray-700 px-6 py-3 rounded-xl font-bold hover:bg-gray-400 transition-colors flex items-center space-x-2"
              >
                <X className="w-5 h-5" />
                <span>Ləğv Et</span>
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Categories List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedCategories.map((category, index) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden"
          >
            <img
              src={category.image}
              alt={category.name}
              className="w-full h-48 object-cover"
            />
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">{category.name}</h3>
              <p className="text-gray-600 mb-4">{category.description}</p>
              
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-500">
                  Sıralama: {(category as any).order || 0}
                </span>
                <div className="flex space-x-1">
                  <button
                    onClick={() => updateOrder(category.id, ((category as any).order || 0) - 1)}
                    className="p-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition-colors"
                    title="Yuxarı"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => updateOrder(category.id, ((category as any).order || 0) + 1)}
                    className="p-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition-colors"
                    title="Aşağı"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(category)}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
                >
                  <Edit2 className="w-4 h-4" />
                  <span>Düzəlt</span>
                </button>
                <button
                  onClick={() => handleDelete(category.id)}
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center space-x-1"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Sil</span>
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};