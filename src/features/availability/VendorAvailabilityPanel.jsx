// Feature: Opening hours and sold out | Owner: 2410493
import { useState } from 'react'
import {
  toggleMenuItemAvailability,
  updateVendorStatus,
} from './availabilityService.js'
import './availability.css'

function VendorAvailabilityPanel({ vendor, menu, canManage }) {
  const [hoursInput, setHoursInput] = useState(vendor.openHours ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleToggleOpen() {
    setError('')
    setSaving(true)
    try {
      await updateVendorStatus(vendor.id, { isOpen: !vendor.isOpen })
    } catch (err) {
      setError(`Could not update shop status: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  async function handleSaveHours(event) {
    event.preventDefault()
    if (!hoursInput.trim()) return
    setError('')
    setSaving(true)
    try {
      await updateVendorStatus(vendor.id, { openHours: hoursInput.trim() })
    } catch (err) {
      setError(`Could not update opening hours: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleItem(item) {
    setError('')
    try {
      await toggleMenuItemAvailability(vendor.id, item.id, item.available === false)
    } catch (err) {
      setError(`Could not update ${item.name}: ${err.message}`)
    }
  }

  const soldOutCount = menu.filter((item) => item.available === false).length

  return (
    <div className="card availability-panel">
      <div className="availability-header">
        <div>
          <span className={vendor.isOpen ? 'status open' : 'status closed'}>
            {vendor.isOpen ? 'Open now' : 'Closed'}
          </span>
          <span className="muted" style={{ marginLeft: '0.6rem' }}>
            Hours: {vendor.openHours} · {soldOutCount} sold out
          </span>
        </div>

        {canManage && (
          <button
            type="button"
            className={`btn btn-small ${vendor.isOpen ? 'btn-close-shop' : 'btn-open-shop'}`}
            style={{ marginTop: 0 }}
            onClick={handleToggleOpen}
            disabled={saving}
          >
            {vendor.isOpen ? 'Mark Shop Closed' : 'Mark Shop Open'}
          </button>
        )}
      </div>

      {!vendor.isOpen && (
        <p className="field-error" role="status">
          This shop is currently closed. Ordering is paused until opening hours.
        </p>
      )}

      {canManage && (
        <>
          <form className="availability-hours-form" onSubmit={handleSaveHours}>
            <label htmlFor="open-hours-input"><strong>Opening hours:</strong></label>
            <input
              id="open-hours-input"
              value={hoursInput}
              onChange={(e) => setHoursInput(e.target.value)}
              placeholder="e.g. 6:00 pm - 10:00 pm"
            />
            <button type="submit" className="btn btn-small" disabled={saving}>
              Update Hours
            </button>
          </form>

          <details>
            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
              Manage item availability ({menu.length} items)
            </summary>
            <ul className="availability-items">
              {menu.map((item) => {
                const isAvailable = item.available !== false
                return (
                  <li key={item.id} className="availability-item">
                    <span>
                      {item.name}{' '}
                      {!isAvailable && <span className="sold-out-badge">Sold out</span>}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-small"
                      style={{ marginTop: 0 }}
                      onClick={() => handleToggleItem(item)}
                    >
                      {isAvailable ? 'Mark Sold Out' : 'Restock'}
                    </button>
                  </li>
                )
              })}
            </ul>
          </details>
        </>
      )}

      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  )
}

export default VendorAvailabilityPanel