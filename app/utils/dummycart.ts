import { CartItem } from '@/app/(public)/(cart)/cart/[cartId]/page'

export const dummyCart: CartItem[] = [
  {
    id: '1',
    name: 'HP ELITEBOOK 840 G5 INTEL CORE i7|8TH GEN|16GB RAM|256GB SSD|14"|DOS|TOUCH',
    price: 50000,
    image: '/hp2.jpg',
    seller: 'Jani store',
    isInStock: true,
    quantity: 1
  },
  {
    id: '2',
    name: 'Smirnoff Ice Black 330ml',
    price: 10000,
    image: '/sminnof.jpg',
    seller: 'Jani store',
    isInStock: true,
    quantity: 1
  },
];
