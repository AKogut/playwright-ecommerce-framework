export const productDetailsSelectors = {
  root: '#inventory_item_container',
  name: '.inventory_details_name',
  price: '.inventory_details_price',
  addToCartButton: 'button[data-test^="add-to-cart"]',
  removeButton: 'button[data-test^="remove"]',
  backLink: '[data-test="back-to-products"]',
} as const;
