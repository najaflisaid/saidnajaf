import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Zap, Shield, Gamepad2, CreditCard, MessageCircle } from 'lucide-react';
import { CategoryGrid } from './CategoryGrid';
import { GameCard } from './GameCard';
import { useGames } from '../hooks/useGames';
import { useAuth } from '../contexts/AuthContext';

export const HomePage: React.FC = () => {
  const { games } = useGames();
  const { userProfile } = useAuth();
  const featuredGames = games.filter(game => game.featured).slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 relative transition-colors">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-500 to-blue-400 dark:from-blue-800 dark:via-blue-700 dark:to-blue-600 text-white py-12 overflow-hidden">
        {/* Gaming Background Elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-8 left-8 w-16 h-16 bg-white/20 rounded-lg rotate-12 animate-pulse"></div>
          <div className="absolute top-12 right-12 w-12 h-12 bg-white/15 rounded-full animate-bounce"></div>
          <div className="absolute bottom-12 left-12 w-14 h-14 bg-white/20 rounded-lg -rotate-12 animate-pulse"></div>
          <div className="absolute bottom-8 right-8 w-10 h-10 bg-white/25 rounded-full animate-bounce"></div>
        </div>
        
        {/* Hero Content */}
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Main Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6"
            >
              <span className="text-white block mb-3">
                Azərbaycanın Ən Böyük
              </span>
              <span className="text-white block">
                Rəqəmsal Məhsul Satış Platforması
              </span>
            </motion.h1>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-6"
            >
              <Link
                to="/games"
                className="bg-white text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-xl font-bold text-base flex items-center justify-center space-x-2 transition-all transform hover:scale-105 shadow-lg"
              >
                <Gamepad2 className="w-6 h-6" />
                <span>Məhsullara Bax</span>
                <ArrowRight className="w-6 h-6" />
              </Link>

              {userProfile && (
                <Link
                  to="/balance"
                  className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-600 px-6 py-3 rounded-xl font-bold text-base flex items-center justify-center space-x-2 transition-all transform hover:scale-105"
                >
                  <CreditCard className="w-6 h-6" />
                  <span>Balans Artır</span>
                </Link>
              )}
            </motion.div>

            {/* Feature Badges */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex justify-center items-center"
            >
              <div className="inline-flex items-center bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-full text-base font-bold shadow-lg border border-white/30">
                ⚡ Sürətli Çatdırılma
              </div>
            </motion.div>
          </div>
        </div>
      </section>



      {/* Categories */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900 transition-colors">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 dark:text-white mb-6"> Məhsul Kateqoriyaları</h2>
            <p className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto">

            </p>
          </motion.div>
          
          <CategoryGrid />
        </div>
      </section>

      {/* Featured Games */}
      {featuredGames.length > 0 && (
        <section className="py-20 bg-white dark:bg-gray-800 transition-colors">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 dark:text-white mb-6 text-center">⭐ Seçilmiş Məhsullar</h2>

            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {featuredGames.map((game, index) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <GameCard game={game} featured />
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-16">
              <Link
                to="/games"
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-2xl font-bold hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg text-sm sm:text-base"
              >
                <span>Bütün Məhsulları Gör</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* WhatsApp Floating Button */}
      <div className="fixed bottom-5 right-5 flex flex-col items-end space-y-3 z-50">
        {/* Support Button */}
        <div className="flex items-center space-x-3">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white dark:bg-gray-800 px-3 py-2 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700"
          >
            <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">Dəstək</span>
          </motion.div>
          <motion.a
            href="https://wa.me/994707332325?text=Salam, mən GameSatış saytından dəstək almaq istəyirəm"
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-105 hover:from-green-600 hover:to-green-700"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <MessageCircle className="w-6 h-6" />
          </motion.a>
        </div>
      </div>
    </div>
  );
};