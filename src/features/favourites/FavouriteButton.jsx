// Feature: Favourites
// Owner: 2413839

import { useState, useEffect } from 'react'; // Do NOT import React
import { db, auth } from '../../firebase.js'; 
import { doc, setDoc, deleteDoc, getDoc } from 'firebase/firestore';

function FavouriteButton({ menuItemId, shopId }) { 
  const [isFavourite, setIsFavourite] = useState(false);
  const [loading, setLoading] = useState(true);


  // Check if this item is already in the user's favourites when the button loads
  useEffect(() => {
    const checkFavourite = async () => {
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }

      const favRef = doc(db, 'users', user.uid, 'favourites', menuItemId);
      const favSnap = await getDoc(favRef);

      if (favSnap.exists()) {
        setIsFavourite(true);
      }
      setLoading(false);
    };

    checkFavourite();
  }, [menuItemId]);

  // Handle clicking the heart button
  const toggleFavourite = async () => {
    const user = auth.currentUser;
    if (!user) {
      alert("Please log in to save favourites!");
      return;
    }

    const favRef = doc(db, 'users', user.uid, 'favourites', menuItemId);

    try {
      if (isFavourite) {
        // Remove from favourites
        await deleteDoc(favRef);
        setIsFavourite(false);
      } else {
        // Add to favourites (Remember to save the shopId so it works for every shop!)
        await setDoc(favRef, {
          menuItemId: menuItemId,
          shopId: shopId, 
          addedAt: new Date().toISOString()
        });
        setIsFavourite(true);
      }
    } catch (error) {
      console.error("Error updating favourite:", error);
    }
  };

  if (loading) return <span>...</span>;

  return (
    <button 
      onClick={toggleFavourite} 
      style={{ 
        background: 'none', 
        border: 'none', 
        cursor: 'pointer', 
        color: isFavourite ? 'red' : 'gray', 
        fontSize: '24px' 
      }}
    >
      {isFavourite ? '♥' : '♡'}
    </button>
  );
}

export default FavouriteButton;