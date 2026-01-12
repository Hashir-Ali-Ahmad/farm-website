export type Product = {
  _id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  moq: number;
  description: string;
  image?: string;
};

export const ORDER_STATUSES = [
  'PENDING', 'CONFIRMED', 'PROCESSING', 'ORDER_FILLED', 'READY_FOR_PICKUP', 'SHIPPED', 'DELIVERED', 'CANCELLED'
];
