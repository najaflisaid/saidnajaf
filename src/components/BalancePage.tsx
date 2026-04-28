import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CreditCard, Wallet, CheckCircle, Clock, X, Copy } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { collection, query, where, onSnapshot, addDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { BalanceRequest } from "../types";
import toast from "react-hot-toast";

export const BalancePage: React.FC = () => {
  const { currentUser, userProfile } = useAuth();
  const [requests, setRequests] = useState<BalanceRequest[]>([]);
  const [amount, setAmount] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, "balanceRequests"),
      where("userId", "==", currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const requestsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        amount: doc.data().amount || 0,
        createdAt: doc.data().createdAt || { seconds: Date.now() / 1000 },
      })) as BalanceRequest[];

      // Sort in memory (desc)
      requestsData.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0;
        const bTime = b.createdAt?.seconds || 0;
        return bTime - aTime;
      });

      setRequests(requestsData);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // 🔹 Birbaşa kartla (iframe) ödəniş
  const handleRequestBalance = async () => {
    if (!currentUser || !userProfile || !amount || parseFloat(amount) <= 0) {
      toast.error("Düzgün məbləğ daxil edin");
      return;
    }

    setLoading(true);
    try {
      const requestedAmount = parseFloat(amount);
      const balanceRequest: Omit<BalanceRequest, "id"> = {
        userId: currentUser.uid,
        userEmail: userProfile.email,
        amount: requestedAmount,
        status: "pending",
        createdAt: new Date(),
        type: "epoint",
      };

      await addDoc(collection(db, "balanceRequests"), balanceRequest);
      toast.success("Birbaşa kart ödəniş sorğusu göndərildi!");
      setAmount("");
      setShowPaymentModal(true); // Firestore sorğusu gedəndən sonra iframe açılır
    } catch (error) {
      toast.error("Xəta baş verdi");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 ABB Kart ilə ödəniş
  const handleAbbPayment = async () => {
    if (!currentUser || !userProfile || !amount || parseFloat(amount) <= 0) {
      toast.error("Düzgün məbləğ daxil edin");
      return;
    }

    setLoading(true);
    try {
      const requestedAmount = parseFloat(amount);
      const balanceRequest: Omit<BalanceRequest, "id"> = {
        userId: currentUser.uid,
        userEmail: userProfile.email,
        amount: requestedAmount,
        status: "pending",
        createdAt: new Date(),
        type: "abb",
      };

      await addDoc(collection(db, "balanceRequests"), balanceRequest);

      toast.success("ABB kart ödəniş sorğusu göndərildi!");
      setAmount("");

      // 🔹 Müştərini WhatsApp-a yönləndiririk
      window.location.href = `https://wa.me/994707332325?text=Sifariş%20üçün%20ödəniş%20etdim.%20Məbləğ:%20${requestedAmount}₼`;
    } catch (error) {
      toast.error("Xəta baş verdi");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText("5522099360724967");
    toast.success("Kart nömrəsi kopyalandı!");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "text-yellow-600 bg-yellow-50";
      case "completed":
        return "text-green-600 bg-green-50";
      case "rejected":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Gözləyir";
      case "completed":
        return "Tamamlandı";
      case "rejected":
        return "Rədd edildi";
      default:
        return "Bilinmir";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Balans Artır</h1>
          <p className="text-gray-600">
            Rəqəmsal Məhsul alış-verişi üçün balansınızı artırın
          </p>
        </motion.div>

        {/* Current Balance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-4 rounded-lg mb-6 text-center"
        >
          <Wallet className="w-6 h-6 mx-auto mb-1 opacity-90" />
          <h2 className="text-base font-bold mb-1">Cari Balansınız</h2>
          <p className="text-xl font-bold">
            ₼{userProfile?.balance.toFixed(2) || "0.00"}
          </p>
        </motion.div>

        {/* Add Balance Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-8 rounded-2xl shadow-lg mb-8"
        >
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <CreditCard className="w-6 h-6 mr-2" />
            Balans Artır
          </h3>

          <div className="space-y-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Məbləğ (₼)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Məbləğ daxil edin..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                min="1"
                step="0.01"
              />
            </div>

            {/* ABB Kart məlumatı */}
            <div className="bg-gray-100 p-4 rounded-xl text-center">
              <p className="font-semibold text-gray-800 mb-2">
                ABB Kart Nömrəsi:
              </p>
              <p className="text-lg font-mono text-gray-700">
                5522 0993 6072 4967
              </p>
              <button
                onClick={copyToClipboard}
                className="mt-2 flex items-center mx-auto px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900"
              >
                <Copy className="w-4 h-4 mr-2" /> Kopyala
              </button>
            </div>

            {/* Ödəniş düymələri */}
            <motion.button
              onClick={handleRequestBalance}
              disabled={!amount || parseFloat(amount) <= 0 || loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Göndərilir..." : "Birbaşa Kartla Ödəniş"}
            </motion.button>

            <motion.button
              onClick={handleAbbPayment}
              disabled={!amount || parseFloat(amount) <= 0 || loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-green-600 to-teal-600 text-white py-4 rounded-xl font-bold text-lg hover:from-green-700 hover:to-teal-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Göndərilir..." : "ABB Kart ilə Ödənişi Təsdiqlə"}
            </motion.button>
          </div>
        </motion.div>

        {/* Fullscreen Payment Iframe */}
        {showPaymentModal && (
          <div className="fixed inset-0 w-full h-full bg-white z-50">
            <button
              onClick={() => setShowPaymentModal(false)}
              className="absolute top-4 right-4 z-50 bg-gray-800 text-white px-3 py-1 rounded-lg"
            >
              Bağla ✖
            </button>

            <iframe
              src="https://epoint.az/az/pay_form_widget?id=7820"
              frameBorder="0"
              allowTransparency={true}
              scrolling="yes"
              className="w-full h-full"
              title="E-point Payment"
            />
          </div>
        )}

        {/* Balance Requests History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-8 rounded-2xl shadow-lg"
        >
          <h3 className="text-2xl font-bold text-gray-800 mb-6">
            Balans Tarixçəsi
          </h3>

          {requests.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              Hələ ki balans artırma sorğunuz yoxdur
            </p>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-xl"
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`p-2 rounded-full ${getStatusColor(
                        request.status
                      )}`}
                    >
                      {request.status === "completed" && (
                        <CheckCircle className="w-5 h-5" />
                      )}
                      {request.status === "pending" && (
                        <Clock className="w-5 h-5" />
                      )}
                      {request.status === "rejected" && (
                        <X className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">
                        ₼{(request.amount || 0).toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(
                          (request.createdAt?.seconds || Date.now() / 1000) *
                            1000
                        ).toLocaleDateString("az-AZ")}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                      request.status
                    )}`}
                  >
                    {getStatusText(request.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
