
export enum Category {
  ALL = 'All',
  COFFEE = 'Coffee',
  TEA = 'Tea',
  FOOD = 'Food',
  DESSERT = 'Dessert'
}

export enum Warehouse {
  MAIN_STORE = 'Main Store Front',
  BACK_ROOM = 'Back Room Storage',
  CENTRAL_WAREHOUSE = 'Central Warehouse'
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  category: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: Category;
  image: string;
  description: string;
  calories?: number;
  
  // Store Management Fields
  barcode?: string;
  reference?: string;
  supplier?: string;
  supplierId?: string; // Link to Supplier
  costPrice?: number;
  margin?: number; // percentage
  expiryDate?: string;
  stock?: number;
  isDiscounted?: boolean;
  discountValue?: number;
  unit?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface AiSuggestion {
  text: string;
  suggestedProductIds: string[];
}

export interface PurchaseOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  costPrice: number;
  total: number;
  expiryDate?: string;
}

export interface PurchaseOrder {
  id: string;
  date: string;
  supplierId: string;
  supplierName: string;
  reference: string;
  warehouse: Warehouse;
  status: 'Ordered' | 'Received';
  items: PurchaseOrderItem[];
  totalCost: number;
}
