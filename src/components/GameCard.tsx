import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, X } from 'lucide-react';
import { Game } from '../types';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface GameCardProps {
  game: Game;
  featured?: boolean;
}

export const GameCard: React.FC<GameCardProps> = ({ game, featured = false }) => {
  const { addToCart } = useCart();
  const { currentUser, userProfile } = useAuth();
  const [showIdModal, setShowIdModal] = React.useState(false);
  const [customerId, setCustomerId] = React.useState('');

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error('🔐 Səbətə əlavə etmək üçün daxil olun');
      return;
    }
    
    if (game.requiresId) {
      setShowIdModal(true);
    } else {
      addToCart(game);
      toast.success(`🎮 ${game.name} səbətə əlavə edildi!`);
    }
  };

  const handleIdSubmit = () => {
    if (!customerId.trim()) {
      toast.error('ID daxil etmək məcburidir');
      return;
    }
    
    const gameWithId = { ...game, userProvidedId: customerId.trim() };
    addToCart(gameWithId);
    toast.success(`🎮 ${game.name} səbətə əlavə edildi!`);
    setShowIdModal(false);
    setCustomerId('');
  };

  const discount = game.originalPrice 
    ? Math.round(((game.originalPrice - game.price) / game.originalPrice) * 100)
    : 0;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden h-full flex flex-col ${
        featured ? 'ring-2 ring-yellow-400' : ''
      }`}
    >
      {featured && (
        <div className="absolute top-3 left-3 bg-white border-2 border-yellow-400 text-black px-4 py-2 rounded-xl text-sm font-bold z-10 shadow-lg">
          Seçilmiş
        </div>
      )}

      {discount > 0 && (
        <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold z-10">
          -{discount}%
        </div>
      )}

      <Link to={`/game/${game.id}`}>
        <div className="aspect-square overflow-hidden flex-shrink-0">
          <img
            src={game.image}
            alt={game.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        </div>

        <div className="p-6 flex-grow flex flex-col">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {game.name}
          </h3>
          
          <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2 flex-grow">
            {game.description}
          </p>

          <div className="flex items-center justify-between mt-auto">
            <div>
              {game.originalPrice && (
                <span className="text-sm text-gray-400 dark:text-gray-500 line-through mr-2">
                  ₼{game.originalPrice}
                </span>
              )}
              <span className="text-2xl font-bold text-green-600 animate-pulse">
                ₼{game.price.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
          </div>
        </div>
      </Link>

      <div className="px-6 pb-6 mt-auto">
        <motion.button
          onClick={handleAddToCart}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-bold hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center space-x-2 group-hover:shadow-lg hover:animate-pulse"
        >
          <ShoppingCart className="w-5 h-5" />
          <span>Səbətə At</span>
        </motion.button>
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
    </motion.div>
  );
};