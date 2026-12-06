import type { ProductKey } from '@data/products';
import type { UserKey } from '@data/users';

type CartStep = 'add' | 'remove';

export type DefectCheck = 'unique-images' | 'sorting' | 'last-name' | `${CartStep}:${ProductKey}`;

type DefectRegistry = Partial<Record<UserKey, Partial<Record<DefectCheck, string>>>>;

const ADD_DOES_NOTHING = 'Add to cart does nothing for this product';
const REMOVE_DOES_NOTHING = 'Remove does nothing for this product';

export const KNOWN_DEFECTS: DefectRegistry = {
  problem: {
    'unique-images': 'every product shows the same image',
    sorting: 'sorting leaves the order unchanged',
    'last-name': 'the last-name field does not keep what is typed',
    'remove:backpack': REMOVE_DOES_NOTHING,
    'remove:bikeLight': REMOVE_DOES_NOTHING,
    'remove:onesie': REMOVE_DOES_NOTHING,
    'add:boltShirt': ADD_DOES_NOTHING,
    'add:fleeceJacket': ADD_DOES_NOTHING,
    'add:redShirt': ADD_DOES_NOTHING,
  },
};

export const knownDefect = (persona: UserKey, check: DefectCheck): string | undefined =>
  KNOWN_DEFECTS[persona]?.[check];
