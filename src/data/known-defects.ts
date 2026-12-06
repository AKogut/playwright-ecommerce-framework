import type { ProductKey } from '@data/products';
import type { UserKey } from '@data/users';

export type DefectCheck = 'unique-images' | 'sorting' | 'last-name' | `add-remove:${ProductKey}`;

type DefectRegistry = Partial<Record<UserKey, Partial<Record<DefectCheck, string>>>>;

const ADD_DOES_NOTHING = 'Add to cart does nothing for this product';
const REMOVE_DOES_NOTHING = 'Remove does nothing for this product';

export const KNOWN_DEFECTS: DefectRegistry = {
  problem: {
    'unique-images': 'every product shows the same image',
    sorting: 'sorting leaves the order unchanged',
    'last-name': 'the last-name field does not keep what is typed',
    'add-remove:backpack': REMOVE_DOES_NOTHING,
    'add-remove:bikeLight': REMOVE_DOES_NOTHING,
    'add-remove:onesie': REMOVE_DOES_NOTHING,
    'add-remove:boltShirt': ADD_DOES_NOTHING,
    'add-remove:fleeceJacket': ADD_DOES_NOTHING,
    'add-remove:redShirt': ADD_DOES_NOTHING,
  },
};

export const knownDefect = (persona: UserKey, check: DefectCheck): string | undefined =>
  KNOWN_DEFECTS[persona]?.[check];
