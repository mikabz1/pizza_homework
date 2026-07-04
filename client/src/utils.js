export function formatPrice(value) {
  return `₪${Number(value || 0).toFixed(2)}`;
}

export function pizzaDescription(pizza) {
  const toppings = pizza.toppings && pizza.toppings.length > 0
    ? pizza.toppings.map((topping) => topping.name).join(', ')
    : 'No toppings';

  return `${pizza.pizzaName} (${pizza.sizeName}) - ${toppings}`;
}
