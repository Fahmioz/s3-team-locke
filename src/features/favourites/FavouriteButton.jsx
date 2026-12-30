// Feature: Favourites
// Owner: 2413839

import { useState, useEffect } from 'react'
import { db, auth } from '../../firebase.js'
import { doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore'

function FavouriteButton({ menuItemId, shopId }) {
  const [isFavourite, setIsFavourite] = useState(false)
  const [loading, setLoading] = useState(true)
  const [fromCache, setFromCache] = useState(false)
  const [note, setNote] = useState('')

  // Fetch config to exercise the Workbox route
  useEffect(() => {
    fetch('/data/favourites.json').catch(() => {})
  }, [])

  // Listen to the favourite document with metadata changes
  useEffect(() => {
    const user = auth.currentUser
    if (!user) { setLoading(false); return }
    
    const favRef = doc(db, 'users', user.uid, 'favourites', menuItemId)
    
    const unsub = onSnapshot(
      favRef,
      { includeMetadataChanges: true },
      (snap) => {
        if (!snap.exists()) {
          setIsFavourite(false)
        } else {
          setIsFavourite(true)
        }
        
        setFromCache(snap.metadata.fromCache)
        
        // THIS IS THE FIX: Check if Firestore has queued this write
        if (snap.metadata.hasPendingWrites) {
          setNote('Saved on this device. It will sync when you reconnect.')
        } else {
          // If no pending writes, only show the "Saved copy" note if we are reading from cache
          if (!snap.metadata.fromCache) {
            setNote('') 
          }
        }
        
        setLoading(false)
      }
    )
    return unsub
  }, [menuItemId])

  async function toggleFavourite() {
    const user = auth.currentUser
    if (!user) { alert('Please log in to save favourites!'); return }
    const favRef = doc(db, 'users', user.uid, 'favourites', menuItemId)

    try {
      if (isFavourite) {
        await deleteDoc(favRef)
      } else {
        await setDoc(favRef, { menuItemId, shopId, addedAt: new Date().toISOString() })
      }
    } catch (err) {
      console.error('Error updating favourite:', err)
    }
  }

  if (loading) return <span>...</span>

  return (
    <span className="favourite-wrap">
      <button
        onClick={toggleFavourite}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: isFavourite ? 'red' : 'gray', fontSize: '24px' }}
      >
        {isFavourite ? '♥' : '♡'}
      </button>
      {/* Show the "Saved copy" note if reading from cache and no pending writes */}
      {fromCache && !note && <p className="cache-note">Saved copy from your last visit.</p>}
      {/* Show the "Saved on this device" note if there are pending writes */}
      {note && <p className="pending-note" style={{color: 'red', fontWeight: 'bold', fontSize: '12px'}} role="status">{note}</p>}
    </span>
  )
}

export default FavouriteButton