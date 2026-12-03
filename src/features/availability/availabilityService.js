//  2410493
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'

export function updateVendorStatus(vendorId, updates) {
  return updateDoc(doc(db, 'vendors', vendorId), updates)
}

export function toggleMenuItemAvailability(vendorId, itemId, available) {
  return updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available })
}