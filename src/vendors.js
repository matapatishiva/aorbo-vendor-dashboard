
const vendors = [
  {
    id: 1,
    name: 'Mountain Adventures',
    phone: '9876543210',
    email: 'mountain@example.com',
    status: 'Active',
    joinedDate: '2026-01-10',
  },
  {
    id: 2,
    name: 'Travel World',
    phone: '9876543211',
    email: 'travel@example.com',
    status: 'Active',
    joinedDate: '2026-02-15',
  },
  {
    id: 3,
    name: 'Nature Trails',
    phone: '9876543212',
    email: 'nature@example.com',
    status: 'Waiting',
    joinedDate: '2026-03-20',
  },
  {
    id: 902,
    name: 'Karnataka Adventure Travels',
    phone: '9876500902',
    email: 'vendor902@example.com',
    status: 'Active',
    joinedDate: '2026-05-15',
    payoutProblem: true,

    business: {
      name: 'Karnataka Adventure Travels',
      type: 'Trekking and Travel',
      owner: 'Sample Owner',
      address: 'Main Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      gst: 'Not provided',
      pan: 'AB******12',
      bankAccount: '********9012',
    },

    treks: [],
    bookings: [],

    money: {
      totalEarnings: 15000,
      pendingPayout: 2000,
      paidAmount: 10000,

      transactions: [
        {
          id: 'TX902-1',
          date: '2026-12-15',
          description: 'Trek booking payment',
          amount: 10000,
          grossAmount: 10000,
          commissionAmount: 1000,
          tdsAmount: 100,
          netAmount: 8900,
          status: 'Paid',
        },
        {
          id: 'TX902-2',
          date: '2026-12-18',
          description: 'Vendor payout',
          amount: 2000,
          status: 'Failed',
          reason: 'Bank verification failed',
        },
        {
          id: 'TX902-3',
          date: '2026-12-20',
          description: 'Recovery adjustment',
          amount: -500,
          netAmount: -500,
          status: 'Completed',
          reason: 'Recovery adjustment',
        },
      ],
    },

    history: [
      {
        action: 'Payout Failed',
        description: 'Payout failed because bank verification was unsuccessful.',
        date: '2026-12-18',
        before: { payoutStatus: 'Pending' },
        after: { payoutStatus: 'Failed' },
      },
    ],
  },
]

const vendorNames = [
  'Adventure Hub',
  'Green Valley Treks',
  'Explore Karnataka',
  'Wild Trails',
  'Sky High Adventures',
  'Nature Walks',
  'Himalayan Explorers',
  'Travel Masters',
  'Mountain Seekers',
  'Forest Adventures',
  'Peak Explorers',
  'Trek Junction',
  'Happy Trails',
  'Outdoor Life',
  'Wanderers Club',
  'Rocky Mountains',
  'Eco Travel',
  'Adventure Point',
  'Valley Explorers',
  'Trek World',
  'Sunrise Adventures',
  'Blue Sky Travels',
  'Wildlife Trekkers',
  'Dream Trails',
  'Global Adventures',
]

const statuses = ['Active', 'Waiting', 'Suspended', 'Banned']

const additionalVendors = vendorNames.map((name, index) => {
  const amount = 1500 + index * 100

  return {
    id: 1001 + index,
    name,
    phone: `900000${String(index + 1).padStart(4, '0')}`,
    email: `vendor${index + 1}@example.com`,
    status: statuses[index % statuses.length],
    joinedDate: `2026-${String((index % 12) + 1).padStart(2, '0')}-15`,
    isTest: index === 0,
    payoutProblem: index === 1 || index === 4,

    business: {
      name,
      type: 'Trekking and Travel',
      owner: `Owner ${index + 1}`,
      address: `${index + 1}, Main Road`,
      city: 'Bengaluru',
      state: 'Karnataka',
      gst: 'Not provided',
    },

    treks: [
      {
        id: `T${index + 1}`,
        name: 'Mountain Adventure Trek',
        location: 'Karnataka',
        price: amount,
        status: 'Active',
      },
    ],

    bookings: [
      {
        id: `B${index + 1}`,
        customer: `Customer ${index + 1}`,
        trekName: 'Mountain Adventure Trek',
        amount,
        status: 'Confirmed',
      },
    ],

    money: {
      totalEarnings: 5000 + index * 500,
      pendingPayout: 1000,
      paidAmount: 4000 + index * 500,

      transactions: [
        {
          id: `TX${index + 1}`,
          date: '2026-12-20',
          description: 'Trek booking payment',
          amount,
          grossAmount: amount,
          commissionAmount: Math.round(amount * 0.1),
          tdsAmount: Math.round(amount * 0.01),
          netAmount: amount - Math.round(amount * 0.11),
          status: 'Paid',
        },
      ],
    },

    history: [
      {
        action: 'Vendor Registered',
        description: 'Vendor account created.',
        date: '2026-01-15',
      },
    ],
  }
})

const allVendors = [...vendors, ...additionalVendors].map((vendor) => ({
  ...vendor,
  vin: vendor.vin || `VIN-${String(vendor.id).padStart(6, '0')}`,
  city: vendor.city || vendor.business?.city || 'Bengaluru',
  trekCount: vendor.trekCount ?? vendor.treks?.length ?? 0,
  bookingCount: vendor.bookingCount ?? vendor.bookings?.length ?? 0,
  totalSales: vendor.totalSales ?? vendor.money?.totalEarnings ?? 0,
}))

export default allVendors
