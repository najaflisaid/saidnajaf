import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Game } from '../types';

export const useGames = (categoryId?: string) => {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collection(db, 'games'));
    
    if (categoryId) {
      q = query(collection(db, 'games'), where('categoryId', '==', categoryId));
    }
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const gamesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        name: doc.data().name || '',
        description: doc.data().description || '',
        price: doc.data().price || 0,
        originalPrice: doc.data().originalPrice || null,
        stock: doc.data().stock || 0
      })) as Game[];
      
      // Sort by order field first, then by createdAt
      gamesData.sort((a, b) => {
        const orderA = (a as any).order || 0;
        const orderB = (b as any).order || 0;
        if (orderA !== orderB) {
          return orderA - orderB;
        }
        const aTime = a.createdAt?.toDate?.() || new Date(0);
        const bTime = b.createdAt?.toDate?.() || new Date(0);
        return bTime.getTime() - aTime.getTime();
      });
      
      setGames(gamesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [categoryId]);

  return { games, loading };
};