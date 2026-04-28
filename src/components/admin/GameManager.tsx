import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Save, X, ArrowUp, ArrowDown } from 'lucide-react';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useGames } from '../../hooks/useGames';
import { useCategories } from '../../hooks/useCategories';
import { Game } from '../../types';
import toast from 'react-hot-toast';

export const GameManager: React.FC = () => {
  const { games, loading } = useGames();
  const { categories } = useCategories();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    image: '',
    additionalImages: '',
    categoryId: '',
    featured: false,
    available: true,
    accountDetails: '',
    requirements: '',
    stock: '',
    requiresId: false,
    order: 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Parse additional images
      const additionalImagesArray = formData.additionalImages
        ? formData.additionalImages.split('\n').map(url => url.trim()).filter(url => url)
        : [];

      const gameData = {
        ...formData,
        images: additionalImagesArray.length > 0 ? [formData.image, ...additionalImagesArray] : [formData.image],
        price: parseFloat(formData.price),
        originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
        stock: formData.stock ? parseInt(formData.stock) : undefined,
        requiresId: formData.requiresId,
        order: parseInt(formData.order.toString()) || 0
      };

      if (editingGame) {
        await updateDoc(doc(db, 'games', editingGame.id), {
          ...gameData,
          updatedAt: new Date()
        });
        toast.success('Məhsul yeniləndi!');
        setEditingGame(null);
      } else {
        await addDoc(collection(db, 'games'), {
          ...gameData,
          createdAt: new Date()
        });
        toast.success('Məhsul əlavə edildi!');
        setShowAddForm(false);
      }
      
      resetForm();
    } catch (error) {
      toast.error('Xəta baş verdi');
      console.error(error);
    }
  };

  const handleEdit = (game: Game) => {
    setEditingGame(game);
    const additionalImages = game.images && game.images.length > 1 
      ? game.images.slice(1).join('\n') 
      : '';
    setFormData({
      name: game.name,
      description: game.description,
      price: game.price.toString(),
      originalPrice: game.originalPrice?.toString() || '',
      image: game.image,
      additionalImages,
      categoryId: game.categoryId,
      featured: game.featured,
      available: game.available,
      accountDetails: game.accountDetails || '',
      requirements: game.requirements || '',
      stock: game.stock?.toString() || '',
      requiresId: game.requiresId || false,
      order: (game as any).order || 0
    });
  };

  const handleDelete = async (gameId: string) => {
    if (window.confirm('Bu məhsulu silmək istədiyinizə əminsiniz?')) {
      try {
        await deleteDoc(doc(db, 'games', gameId));
        toast.success('Məhsul silindi!');
      } catch (error) {
        toast.error('Xəta baş verdi');
        console.error(error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      originalPrice: '',
      image: '',
      additionalImages: '',
      categoryId: '',
      featured: false,
      available: true,
      accountDetails: '',
      requirements: '',
      stock: '',
      requiresId: false,
      order: 0
    });
    setShowAddForm(false);
    setEditingGame(null);
  };

  const updateOrder = async (gameId: string, newOrder: number) => {
    try {
      await updateDoc(doc(db, 'games', gameId), {
        order: newOrder,
        updatedAt: new Date()
      });
      toast.success('Sıralama yeniləndi!');
    } catch (error) {
      toast.error('Xəta baş verdi');
      console.error(error);
    }
  };

  // Sort games by order
  const sortedGames = [...games].sort((a, b) => {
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
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Məhsul İdarəetməsi</h1>
          <p className="text-gray-600">Rəqəmsal məhsullarını idarə edin</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Yeni Məhsul</span>
        </button>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingGame) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-lg mb-8"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            {editingGame ? 'Məhsulu Düzəlt' : 'Yeni Məhsul Əlavə Et'}
          </h3>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              <label className="block text-gray-700 font-semibold mb-2">Kateqoriya</label>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Kateqoriya seçin</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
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
              <label className="block text-gray-700 font-semibold mb-2">Qiymət (₼)</label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Orijinal Qiymət (₼)</label>
              <input
                type="number"
                step="0.01"
                value={formData.originalPrice}
                onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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

            <div className="md:col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">Əlavə Şəkillər (hər sətirdə bir URL)</label>
              <textarea
                value={formData.additionalImages}
                onChange={(e) => setFormData({ ...formData, additionalImages: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={4}
                placeholder="https://example.com/image2.jpg&#10;https://example.com/image3.jpg&#10;https://example.com/image4.jpg"
              />
              <p className="text-sm text-gray-500 mt-1">Hər sətirdə bir şəkil URL-i daxil edin</p>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Stok</label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">Hesab Məlumatları</label>
              <textarea
                value={formData.accountDetails}
                onChange={(e) => setFormData({ ...formData, accountDetails: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Hesab məlumatları və ya təlimatlar..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-gray-700 font-semibold mb-2">Tələblər</label>
              <textarea
                value={formData.requirements}
                onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Sistem tələbləri və ya digər məlumatlar..."
              />
            </div>

            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="rounded"
                />
                <span>Seçilmiş məhsul</span>
              </label>

              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.available}
                  onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                  className="rounded"
                />
                <span>Mövcuddur</span>
              </label>

              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.requiresId}
                  onChange={(e) => setFormData({ ...formData, requiresId: e.target.checked })}
                  className="rounded"
                />
                <span>Müştəridən ID tələb et</span>
              </label>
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
            <div className="md:col-span-2 flex space-x-4">
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <Save className="w-5 h-5" />
                <span>{editingGame ? 'Yenilə' : 'Əlavə Et'}</span>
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

      {/* Games List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedGames.map((game, index) => (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden"
          >
            <img
              src={game.image}
              alt={game.name}
              className="w-full h-48 object-cover"
            />
            <div className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-gray-800">{game.name}</h3>
                {game.featured && (
                  <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                    Seçilmiş
                  </span>
                )}
              </div>
              
              <p className="text-gray-600 text-sm mb-3 line-clamp-2">{game.description}</p>
              
              <div className="flex items-center justify-between mb-4">
                <div>
                  {game.originalPrice && (
                    <span className="text-sm text-gray-400 line-through mr-2">
                      ₼{game.originalPrice}
                    </span>
                  )}
                  <span className="text-lg font-bold text-green-600">
                    ₼{game.price.toFixed(2)}
                  </span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  game.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {game.available ? 'Mövcud' : 'Bitib'}
                </span>
              </div>
              
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-500">
                  Sıralama: {(game as any).order || 0}
                </span>
                <div className="flex space-x-1">
                  <button
                    onClick={() => updateOrder(game.id, ((game as any).order || 0) - 1)}
                    className="p-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition-colors"
                    title="Yuxarı"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => updateOrder(game.id, ((game as any).order || 0) + 1)}
                    className="p-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition-colors"
                    title="Aşağı"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(game)}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
                >
                  <Edit2 className="w-4 h-4" />
                  <span>Düzəlt</span>
                </button>
                <button
                  onClick={() => handleDelete(game.id)}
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