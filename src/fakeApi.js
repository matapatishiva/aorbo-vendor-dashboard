
import allVendors from './vendors'

// Simulated API: 200–1500 ms delay and 10% failure rate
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

// Standard API response format
export async function fakeApiResponse(data) {
  try {
    const result = await fakeApi(data)
    return { success: true, data: result }
  } catch (error) {
    return {
      success: false,
      message: error.message || 'Something went wrong.',
    }
  }
}

// Get all vendors
export function getAllVendors() {
  return fakeApi(allVendors)
}

// Get one vendor
export function getVendorById(id) {
  const vendor = allVendors.find(
    (item) => String(item.id) === String(id)
  )

  if (!vendor) {
    return Promise.reject(new Error('Vendor not found.'))
  }

  return fakeApi(vendor)
}

// Get today's date in local YYYY-MM-DD format
function getLocalDate() {
  const today = new Date()

  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// Check whether a vendor's suspension has expired
export function isSuspensionExpired(vendor) {
  if (
    vendor?.status !== 'Suspended' ||
    !vendor?.suspensionEndDate
  ) {
    return false
  }

  return vendor.suspensionEndDate < getLocalDate()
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

  if (status === 'Suspended') {
    if (!reason?.trim() || !endDate) {
      return Promise.reject(
        new Error('Suspension reason and end date are required.')
      )
    }

    if (endDate < getLocalDate()) {
      return Promise.reject(
        new Error('Suspension end date cannot be in the past.')
      )
    }
  }

  if (status === 'Banned' && !reason?.trim()) {
    return Promise.reject(
      new Error('Ban reason is required.')
    )
  }

  const previousStatus = vendor.status

  const updatedVendor = {
    ...vendor,
    status,
    suspensionReason:
      status === 'Suspended' ? reason.trim() : '',
    suspensionEndDate:
      status === 'Suspended' ? endDate : '',
    banReason:
      status === 'Banned' ? reason.trim() : '',
    history: [
      ...(vendor.history || []),
      {
        id: `STATUS-${Date.now()}`,
        action: `Vendor status changed to ${status}`,
        date: new Date().toISOString(),
        before: { status: previousStatus },
        after: { status },
        reason: reason?.trim() || '',
        endDate: endDate || '',
        changedBy: role,
      },
    ],
  }

  // Save changes only after the simulated API succeeds
  return fakeApi(updatedVendor).then((result) => {
    Object.assign(vendor, result)
    return result
  })
}
