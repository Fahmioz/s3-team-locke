import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { placeOrders } from '../services/orders.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { PromoInput, calculateDiscount } from '../features/promos/index.js'

function CartPage() {
  const { cart, total, changeQty, removeFromCart, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)

  const shopId = cart[0]?.item?.vendorId || ''
  const discountAmount = appliedPromo ? appliedPromo.discountAmount : 0
  const finalTotal = Number(Math.max(0, total - discountAmount).toFixed(2))

  async function handlePlaceOrder(details) {
    setError('')
    try {
      await placeOrders(user, cart, {
        ...details,
        promoCode: appliedPromo?.code || null,
        promoShopId: appliedPromo?.shopId || null,
        discountAmount,
        isVipPromo: Boolean(appliedPromo?.isVip),
        finalTotal,
      })
      clearCart()
      setAppliedPromo(null)
      navigate('/orders')
    } catch (err) {
      setError(`Could not place the order: ${err.message}`)
    }
  }

  if (cart.length === 0) {
    return (
      <section>
        <h2 className="section-title">Your cart</h2>
        {error && <p className="field-error" role="alert">{error}</p>}
        <p className="muted">Your cart is empty.</p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">Your cart</h2>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="cart-layout">
        <div className="card">
          <ul className="cart-list">
            {cart.map((line) => (
              <CartItem
                key={line.item.id}
                line={line}
                onChangeQty={changeQty}
                onRemove={removeFromCart}
              />
            ))}
          </ul>
          <PromoInput
            shopId={shopId}
            subtotal={total}
            studentUid={user?.uid}
            studentEmail={user?.email}
            appliedPromo={appliedPromo}
            onApplyPromo={setAppliedPromo}
          />
          <p className="cart-total">
            {appliedPromo ? (
              <>
                Subtotal: RM {total.toFixed(2)} · Discount: -RM {discountAmount.toFixed(2)}
                <br />
                Total: RM {finalTotal.toFixed(2)}
              </>
            ) : (
              <>Total: RM {total.toFixed(2)}</>
            )}
          </p>
        </div>
        <CheckoutForm onPlaceOrder={handlePlaceOrder} />
      </div>
    </section>
  )
}

export default CartPage