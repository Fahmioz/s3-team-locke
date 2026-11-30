// Feature: Filter by category | Owner: 2414551
import {
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

export function subscribeToCategoryMenu(vendorId, category, onData, onError) {
  const menuRef = collection(db, 'vendors', vendorId, 'menu')
  const menuQuery = category ? query(menuRef, where('category', '==', category)) : menuRef

  return onSnapshot(menuQuery, (snapshot) => {
    onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))
  }, onError)
}
