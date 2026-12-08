import type {Department} from '@/lib/types';

export const departmentCopy: Record<Department, {title: string; intro: string}> = {
  clothing: {title: 'Clothing', intro: 'Dresses, tailoring, knitwear and outerwear for every day and evening.'},
  jewelry: {title: 'Jewelry', intro: 'Necklaces, rings, earrings and bracelets, from everyday pieces to statement ones.'},
};
