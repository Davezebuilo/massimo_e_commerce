import type {Department} from '@/lib/types';

export const departmentCopy: Record<Department, {title: string; intro: string}> = {
  clothing: {title: 'Clothing', intro: 'Dresses, shirting and tailoring in linen, cotton and wool.'},
  jewelry: {title: 'Jewelry', intro: 'Fine chains, rings, hoops and bracelets in 18k gold and sterling silver.'},
};
