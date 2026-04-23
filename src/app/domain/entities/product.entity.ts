export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export interface ProductDto {
  title: string;
  price: number;
  description: string;
  category: string;
  image?: string;
  imageFile?: File | null;
}

// export const CATEGORIES = [
//   'electronics',
//   'jewelery',
//   "men's clothing",
//   "women's clothing",
//   "shoes"
// ];
