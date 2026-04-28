import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Plus, Minus, Trash2, CreditCard } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { collection, doc, runTransaction } from 'firebase/firestore';
import { db } from '../lib/firebase';
import toast from 'react-hot-toast';

export const CartPage: React.FC = () => {
  const { cartItems, updateCartItem, removeFromCart, clearCart, getTotalPrice } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

  const handleCheckout = async () => {
    if (!currentUser) {
      toast.error('Daxil olun');
      return;
    }

    const totalAmount = getTotalPrice();
    if (totalAmount <= 0) {
      toast.error('Səbət boşdur');
      return;
    }

    setLoading(true);
    try {
      await runTransaction(db, async (transaction) => {
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await transaction.get(userRef);

        if (!userSnap.exists()) throw new Error('İstifadəçi tapılmadı');

        const userData = userSnap.data() || {};
        const currentBalance = Number(userData.balance) || 0;
        const userEmail = userData.email || 'unknown';
        const userName = userData.name || 'İstifadəçi';

        if (currentBalance < totalAmount) {
          throw new Error('Balans kifayət etmir');
        }

        // Balansı yenilə
        transaction.update(userRef, {
          balance: currentBalance - totalAmount,
        });

        // Sifarişi əlavə et
        const orderRef = doc(collection(db, 'orders'));
        transaction.set(orderRef, {
          userId: currentUser.uid,
          userEmail,
          userName,
          items: cartItems.map((item) => ({
            gameId: item.game.id,
            gameName: item.game.name,
            quantity: item.quantity,
            price: Number(item.game.price * item.quantity) || 0,
            accountDetails: item.game.accountDetails || null,
            customerId: item.game.userProvidedId || null,
          })),
          totalAmount,
          status: 'pending',
          createdAt: new Date(),
        });
      });

      clearCart();
      toast.success('Sifarişiniz uğurla verildi!');
      navigate('/orders');
    } catch (error: any) {
      toast.error(error.message || 'Xəta baş verdi');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="text-center py-16">
            <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Səbətiniz boşdur</h2>
            <p className="text-gray-600 mb-8">Məhsullara baxın və sevimli məhsullarınızı əlavə edin</p>
            <button
              onClick={() => navigate('/games')}
              className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors"
            >
              Məhsullara Bax
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Səbət</h1>
          <p className="text-gray-600">Seçdiyiniz məhsullar</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-6 rounded-2xl shadow-lg"
              >
                <div className="flex items-center space-x-4">
                  <img
                    src={item.game.image}
                    alt={item.game.name}
                    className="w-20 h-20 object-cover rounded-xl"
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800">{item.game.name}</h3>
                    <p className="text-green-600 font-semibold">₼{item.game.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateCartItem(item.game.id, item.quantity - 1)}
                      className="p-1 text-gray-500 hover:text-red-600 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateCartItem(item.game.id, item.quantity + 1)}
                      className="p-1 text-gray-500 hover:text-blue-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.game.id)}
                    className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-6 rounded-2xl shadow-lg h-fit"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-6">Sifariş Xülasəsi</h3>
            
            <div className="space-y-4 mb-6">
              {cartItems.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.game.name} x{item.quantity}</span>
                  <span>₼{(item.game.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between text-lg font-bold">
                <span>Ümumi:</span>
                <span className="text-green-600">₼{getTotalPrice().toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-bold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-5 h-5" />
              <span>{loading ? 'Sifarişiniz verilir...' : 'Sifarişi Tamamla'}</span>
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
