export type ProductCategory = 'Shirts & Tops' | 'Denim & Trousers';

export interface Product {
  id: string;
  title: string;
  price: number;
  category: ProductCategory;
  sizes: string[];
  description: string;
  image_url: string;
  created_at?: string;
}

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
}
