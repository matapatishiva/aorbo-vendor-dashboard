
import allVendors from './vendors'

export function fakeApi(data) {
  return new Promise((resolve, reject) => {
    const delay = Math.floor(Math.random() * 1301) + 200

    setTimeout(() => {
      const shouldFail = Math.random() < 0.1

      if (shouldFail) {
        reject(new Error('Something went wrong. Please try again.'))
      } else {
        resolve(data)
      }
    }, delay)
  })
}

export function getAllVendors() {
  return fakeApi(allVendors)
}

export function getVendorById(id) {
  const vendor = allVendors.find(
    (item) => String(item.id) === String(id)
  )

  if (!vendor) {
    return Promise.reject(new Error('Vendor not found.'))
  }

  return fakeApi(vendor)
}

// Update vendor status
export function updateVendorStatus(id, update, role) {
  if (role !== 'Admin') {
    return Promise.reject(
      new Error('You do not have permission to change vendor status.')
    )
  }

  const vendor = allVendors.find(
    (item) => String(item.id) === String(id)
  )

  if (!vendor) {
    return Promise.reject(new Error('Vendor not found.'))
  }

  const { status, reason, endDate } = update

  if (!['Active', 'Suspended', 'Banned'].includes(status)) {
    return Promise.reject(new Error('Invalid vendor status.'))
  }

  if (status === 'Suspended' && (!reason?.trim() || !endDate)) {
    return Promise.reject(
      new Error('Suspension reason and end date are required.')
    )
  }

  if (status === 'Banned' && !reason?.trim()) {
    return Promise.reject(
      new Error('Ban reason is required.')
    )
  }

  const updatedVendor = {
    ...vendor,
    status,
    suspensionReason: status === 'Suspended' ? reason.trim() : '',
    suspensionEndDate: status === 'Suspended' ? endDate : '',
    banReason: status === 'Banned' ? reason.trim() : '',
    history: [
      ...(vendor.history || []),
      {
        action: `Vendor status changed to ${status}`,
        date: new Date().toISOString(),
        reason: reason || '',
        endDate: endDate || '',
      },
    ],
  }

  // Update local vendor data only after API success
  return fakeApi(updatedVendor).then((result) => {
    Object.assign(vendor, result)
    return result
  })
}
