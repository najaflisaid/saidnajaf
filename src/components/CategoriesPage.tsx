import React from 'react';
import { motion } from 'framer-motion';
import { CategoryGrid } from './CategoryGrid';

export const CategoriesPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
            <span className="text-gray-800">Məhsul Kateqoriyaları</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Sevimli Rəqəmsal növünüzü seçin və ən yaxşı məhsulları kəşf edin
          </p>
        </motion.div>

        {/* Categories Grid */}
        <CategoryGrid />
      </div>
    </div>
  );
};