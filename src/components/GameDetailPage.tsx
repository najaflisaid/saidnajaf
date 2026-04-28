import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, ShoppingCart, Star, Shield, Clock, Check, X } from 'lucide-react';
import { db } from '../lib/firebase';
import { Game } from '../types';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export const GameDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { currentUser } = useAuth();
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [showIdModal, setShowIdModal] = useState(false);
  const [customerId, setCustomerId] = useState('');

  // Define images array from game data
  const images = game?.images && game.images.length > 0 
    ? game.images 
    : game?.image 
      ? [game.image] 
      : [];

  useEffect(() => {
    const fetchGame = async () => {
      if (!id) return;
      
      try {
        const gameDoc = await getDoc(doc(db, 'games', id));
        if (gameDoc.exists()) {
          setGame({ id: gameDoc.id, ...gameDoc.data() } as Game);
        } else {
          toast.error('Məhsul tapılmadı');
          navigate('/games');
        }
      } catch (error) {
        console.error('Error fetching game:', error);
        toast.error('Xəta baş verdi');
      } finally {
        setLoading(false);
      }
    };

    fetchGame();
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (!currentUser) {
      toast.error('Səbətə əlavə etmək üçün daxil olun');
      navigate('/login');
      return;
    }
    if (!game) return;
    
    if (game.requiresId) {
      setShowIdModal(true);
    } else {
      addToCart(game);
      toast.success(`${game.name} səbətə əlavə edildi!`);
    }
  };

  const handleIdSubmit = () => {
    if (!customerId.trim()) {
      toast.error('ID daxil etmək məcburidir');
      return;
    }
    
    if (!game) return;
    const gameWithId = { ...game, userProvidedId: customerId.trim() };
    addToCart(gameWithId);
    toast.success(`${game.name} səbətə əlavə edildi!`);
    setShowIdModal(false);
    setCustomerId('');
  };

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && selectedImage < images.length - 1) {
      setSelectedImage(selectedImage + 1);
    }
    if (isRightSwipe && selectedImage > 0) {
      setSelectedImage(selectedImage - 1);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && selectedImage > 0) {
        setSelectedImage(selectedImage - 1);
      }
      if (e.key === 'ArrowRight' && selectedImage < images.length - 1) {
        setSelectedImage(selectedImage + 1);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [selectedImage, images.length]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Məhsul tapılmadı</h2>
          <button
            onClick={() => navigate('/games')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Məhsullara qayıt
          </button>
        </div>
      </div>
    );
  }

  const discount = game.originalPrice 
    ? Math.round(((game.originalPrice - game.price) / game.originalPrice) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <nav className="flex items-center space-x-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-blue-600 transition-colors">Ana Səhifə</Link>
            <span>/</span>
            <Link to="/games" className="hover:text-blue-600 transition-colors">Məhsullar</Link>
            <span>/</span>
            <span className="text-gray-800 font-semibold">{game.name}</span>
          </nav>
        </motion.div>

        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 mb-8 transition-colors bg-white px-4 py-2 rounded-lg shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Geri</span>
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div 
              className="aspect-square overflow-hidden rounded-2xl bg-white shadow-lg relative group cursor-pointer"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <img
                src={images[selectedImage]}
                alt={game.name}
                className="w-full h-full object-cover"
              />
              
              {/* Navigation arrows */}
              {images.length > 1 && (
                <>
                  {selectedImage > 0 && (
                    <button
                      onClick={() => setSelectedImage(selectedImage - 1)}
                      className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ←
                    </button>
                  )}
                  {selectedImage < images.length - 1 && (
                    <button
                      onClick={() => setSelectedImage(selectedImage + 1)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      →
                    </button>
                  )}
                </>
              )}
              
              {/* Image counter */}
              {images.length > 1 && (
                <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                  {selectedImage + 1} / {images.length}
                </div>
              )}
            </div>
            
            {images.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                      selectedImage === index ? 'border-blue-500' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${game.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Game Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{game.name}</h1>
              
              {/* Rating */}
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-gray-600">(4.8)</span>
              </div>

              {/* Price */}
              <div className="flex items-center space-x-4 mb-6">
                {game.originalPrice && (
                  <span className="text-xl text-gray-400 line-through">
                    ₼{game.originalPrice.toFixed(2)}
                  </span>
                )}
                <span className="text-3xl font-bold text-green-600">
                  ₼{game.price.toFixed(2)}
                </span>
                {discount > 0 && (
                  <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    -{discount}% ENDİRİM
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Təsvir</h3>
              <p className="text-gray-600 leading-relaxed">{game.description}</p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2 text-green-600">
                <Shield className="w-5 h-5" />
                <span className="text-sm font-semibold">🛡️ Təhlükəsiz</span>
              </div>
              <div className="flex items-center space-x-2 text-blue-600">
                <Clock className="w-5 h-5" />
                <span className="text-sm font-semibold">⚡ Sürətli Çatdırılma</span>
              </div>
            </div>

            {/* Account Details */}
            {game.accountDetails && (
              <div className="bg-blue-50 p-4 rounded-xl">
                <h3 className="text-lg font-bold text-gray-800 mb-2">Hesab Məlumatları</h3>
                <p className="text-gray-700 text-sm whitespace-pre-line">{game.accountDetails}</p>
              </div>
            )}

            {/* Requirements */}
            {game.requirements && (
              <div className="bg-gray-50 p-4 rounded-xl">
                <h3 className="text-lg font-bold text-gray-800 mb-2">Tələblər</h3>
                <p className="text-gray-700 text-sm whitespace-pre-line">{game.requirements}</p>
              </div>
            )}

            {/* Add to Cart Button */}
            <motion.button
              onClick={handleAddToCart}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center space-x-2 shadow-lg"
            >
              <ShoppingCart className="w-6 h-6" />
              <span>Səbətə Əlavə Et</span>
            </motion.button>

            {/* Stock Info */}
            {game.stock !== undefined && (
              <div className="text-center">
                <span className="text-sm text-gray-600">
                  Stokda: <span className="font-semibold text-green-600">{game.stock} ədəd</span>
                </span>
              </div>
            )}
          </motion.div>
        </div>

        {/* ID Modal */}
        {showIdModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-2xl max-w-md w-full relative"
            >
              <button
                onClick={() => {
                  setShowIdModal(false);
                  setCustomerId('');
                }}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X className="w-6 h-6" />
              </button>

              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">ID Daxil Et</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Bu məhsul üçün ID daxil etmək məcburidir:
              </p>
              
              <div className="mb-6">
                <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
                  Müştəri ID
                </label>
                <input
                  type="text"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  placeholder="ID daxil edin..."
                  autoFocus
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleIdSubmit}
                  className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors"
                >
                  Təsdiq Et
                </button>
                <button
                  onClick={() => {
                    setShowIdModal(false);
                    setCustomerId('');
                  }}
                  className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-3 rounded-xl font-bold hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                >
                  Ləğv Et
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};