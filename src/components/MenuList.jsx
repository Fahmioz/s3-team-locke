import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'

function MenuList({ items, shopId }) { 
  const { addToCart } = useCart()

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  return (
    <div className="grid">
      {items.map((item) => (
        // Pass shopId down to the card!
        <MenuItemCard key={item.id} item={item} onAdd={addToCart} shopId={shopId} /> 
      ))}
    </div>
  )
}

export default MenuList
