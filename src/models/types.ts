export type BookingStatus = 'requested' | 'confirmed' | 'cancelled';

export interface Customer {
  name: string;
  phone: string;
}

export interface Table {
  number: number;
  seats: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Plov' | 'Salads' | 'Drinks';
  priceUzs: number;
  prepTimeMin: number;
  description: string;
}

export interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface PreOrder {
  items: OrderItem[];
  pickupTime: string;
}

export interface Booking {
  id: string;
  customer: Customer;
  tableNumber: number;
  date: string;
  time: string;
  guests: number;
  status: BookingStatus;
  preOrder?: PreOrder;
}
