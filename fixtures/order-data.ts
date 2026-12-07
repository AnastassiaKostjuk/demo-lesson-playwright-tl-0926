export const order = (status: string, id = 212213123) => ({
  status,
  courierId: null,
  customerName: 'Test Customer',
  customerPhone: '12341234',
  comment: 'Test order',
  id,
})
