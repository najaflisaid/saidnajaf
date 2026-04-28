import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCategories } from '../hooks/useCategories';

export const CategoryGrid: React.FC = () => {
  const { categories, loading } = useCategories();

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="bg-gray-700 animate-pulse rounded-lg h-60"
          ></div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {categories.map((category, index) => (
        <motion.div
          key={category.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="h-full"
        >
          <Link
            to={`/games?category=${category.id}`}
            className="flex flex-col h-full bg-gray-800 dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group"
          >
            {/* Üst görsel */}
            <div className="relative w-full h-[200px] overflow-hidden">
              <img
                src={category.image}
                alt={category.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>

            {/* Şəkilin altında başlıq və alt yazı */}
            <div className="p-3">
              <h3 className="text-white font-medium text-sm text-left">
                {category.name}
              </h3>
              <p className="text-gray-400 text-xs mt-1">
                Orjinal 
              </p>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
};