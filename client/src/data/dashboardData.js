export const monthlyReturns = [
  { month: 'Jan', returns: 420, resolved: 320 },
  { month: 'Feb', returns: 580, resolved: 430 },
  { month: 'Mar', returns: 490, resolved: 410 },
  { month: 'Apr', returns: 720, resolved: 570 },
  { month: 'May', returns: 640, resolved: 530 },
  { month: 'Jun', returns: 850, resolved: 700 },
  { month: 'Jul', returns: 760, resolved: 650 },
  { month: 'Aug', returns: 950, resolved: 790 },
  { month: 'Sep', returns: 880, resolved: 740 },
  { month: 'Oct', returns: 1100, resolved: 920 },
  { month: 'Nov', returns: 980, resolved: 850 },
  { month: 'Dec', returns: 1250, resolved: 1050 },
];

export const returnReasons = [
  { name: 'Wrong Size', value: 35, color: '#7650E8' },
  { name: 'Damaged', value: 25, color: '#10B981' },
  { name: 'Not as Expected', value: 22, color: '#F5A623' },
  { name: 'Other', value: 18, color: '#A5B4FC' },
];

export const recentReturns = [
  {
    id: 'RET-2026-001',
    customer: 'Olivia Martin',
    product: 'Wireless Headphones',
    reason: 'Damaged',
    date: '20 Nov 2026',
    status: 'Under Review',
    statusClass: 'review',
  },
  {
    id: 'RET-2026-002',
    customer: 'Noah Williams',
    product: 'Smart Watch',
    reason: 'Wrong Size',
    date: '19 Nov 2026',
    status: 'Approved',
    statusClass: 'approved',
  },
  {
    id: 'RET-2026-003',
    customer: 'Emma Johnson',
    product: 'Running Shoes',
    reason: 'Not as Expected',
    date: '18 Nov 2026',
    status: 'Pending',
    statusClass: 'pending',
  },
  {
    id: 'RET-2026-004',
    customer: 'Liam Brown',
    product: 'Bluetooth Speaker',
    reason: 'Defective',
    date: '17 Nov 2026',
    status: 'Refunded',
    statusClass: 'refunded',
  },
  {
    id: 'RET-2026-005',
    customer: 'Sophia Davis',
    product: 'Travel Backpack',
    reason: 'Wrong Product',
    date: '16 Nov 2026',
    status: 'Rejected',
    statusClass: 'rejected',
  },
];
