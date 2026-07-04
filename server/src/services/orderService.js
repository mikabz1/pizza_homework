const menu = require('../data/menu');
const { AppError } = require('../utils/errors');

const orders = [];
let nextOrderId = 1;

const VALID_STATUSES = ['new', 'preparing', 'ready', 'delivered'];
const STATUS_TRANSITIONS = {
  new: 'preparing',
  preparing: 'ready',
  ready: 'delivered'
};

function roundPrice(value) {
  return Math.round(value * 100) / 100;
}

function findById(items, id) {
  return items.find((item) => item.id === id);
}

function validateCustomerFields(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Request body is required.');
  }

  const requiredFields = ['customerName', 'phone', 'deliveryAddress', 'pizzas'];
  for (const field of requiredFields) {
    if (!(field in body)) {
      throw new AppError(400, `Missing required field: ${field}.`);
    }
  }

  if (typeof body.customerName !== 'string' || body.customerName.trim().length === 0) {
    throw new AppError(400, 'customerName must be a non-empty string.');
  }

  if (typeof body.phone !== 'string' || body.phone.trim().length === 0) {
    throw new AppError(400, 'phone must be a non-empty string.');
  }

  if (typeof body.deliveryAddress !== 'string' || body.deliveryAddress.trim().length === 0) {
    throw new AppError(400, 'deliveryAddress must be a non-empty string.');
  }

  if (!Array.isArray(body.pizzas) || body.pizzas.length === 0) {
    throw new AppError(400, 'pizzas must contain at least one pizza.');
  }
}

function normalizeAndValidatePizzas(pizzas) {
  return pizzas.map((pizza, index) => {
    if (!pizza || typeof pizza !== 'object') {
      throw new AppError(400, `Pizza at index ${index} is invalid.`);
    }

    const pizzaId = pizza.pizzaId || pizza.id;
    const sizeId = pizza.sizeId;
    const toppingIds = pizza.toppingIds || [];

    const menuPizza = findById(menu.pizzas, pizzaId);
    if (!menuPizza) {
      throw new AppError(400, `Invalid pizzaId at index ${index}.`);
    }

    const menuSize = findById(menu.sizes, sizeId);
    if (!menuSize) {
      throw new AppError(400, `Invalid sizeId at index ${index}.`);
    }

    if (!Array.isArray(toppingIds)) {
      throw new AppError(400, `toppingIds must be an array at index ${index}.`);
    }

    if (toppingIds.length > 3) {
      throw new AppError(400, 'A pizza cannot contain more than three toppings.');
    }

    const toppings = toppingIds.map((toppingId) => {
      const topping = findById(menu.toppings, toppingId);
      if (!topping) {
        throw new AppError(400, `Invalid toppingId: ${toppingId}.`);
      }
      return topping;
    });

    return {
      pizzaId: menuPizza.id,
      pizzaName: menuPizza.name,
      pizzaPrice: menuPizza.price,
      sizeId: menuSize.id,
      sizeName: menuSize.name,
      sizePrice: menuSize.price,
      toppings: toppings.map((topping) => ({
        toppingId: topping.id,
        name: topping.name,
        price: topping.price
      }))
    };
  });
}

function calculatePrice(validPizzas) {
  const basePizzaTotal = validPizzas.reduce((sum, pizza) => sum + pizza.pizzaPrice, 0);
  const sizeTotal = validPizzas.reduce((sum, pizza) => sum + pizza.sizePrice, 0);
  const toppingTotal = validPizzas.reduce(
    (sum, pizza) => sum + pizza.toppings.reduce((innerSum, topping) => innerSum + topping.price, 0),
    0
  );

  // Personal rule for student ID ending in 9:
  // 5% discount applies only to the base pizza prices when ordering three or more pizzas.
  const discount = validPizzas.length >= 3 ? basePizzaTotal * 0.05 : 0;
  const totalPrice = basePizzaTotal + sizeTotal + toppingTotal - discount;

  return {
    basePizzaTotal: roundPrice(basePizzaTotal),
    sizeTotal: roundPrice(sizeTotal),
    toppingTotal: roundPrice(toppingTotal),
    discount: roundPrice(discount),
    totalPrice: roundPrice(totalPrice)
  };
}

function createOrder(body) {
  validateCustomerFields(body);
  const validPizzas = normalizeAndValidatePizzas(body.pizzas);
  const price = calculatePrice(validPizzas);

  const order = {
    id: String(nextOrderId++),
    customerName: body.customerName.trim(),
    phone: body.phone.trim(),
    deliveryAddress: body.deliveryAddress.trim(),
    pizzas: validPizzas,
    priceBreakdown: price,
    totalPrice: price.totalPrice,
    status: 'new',
    paymentStatus: 'paid',
    createdAt: new Date().toISOString()
  };

  orders.push(order);
  return order;
}

function getOrderById(id) {
  const order = orders.find((item) => item.id === String(id));
  if (!order) {
    throw new AppError(404, 'Order not found.');
  }
  return order;
}

function getOrders(status) {
  if (!status) {
    return orders;
  }

  if (!VALID_STATUSES.includes(status)) {
    throw new AppError(400, 'Invalid status filter.');
  }

  return orders.filter((order) => order.status === status);
}

function updateOrderStatus(id, newStatus) {
  if (!newStatus) {
    throw new AppError(400, 'Missing required field: status.');
  }

  if (!VALID_STATUSES.includes(newStatus)) {
    throw new AppError(400, 'Invalid order status.');
  }

  const order = getOrderById(id);
  const expectedNextStatus = STATUS_TRANSITIONS[order.status];

  if (expectedNextStatus !== newStatus) {
    throw new AppError(409, `Invalid status transition from ${order.status} to ${newStatus}.`);
  }

  order.status = newStatus;
  return order;
}

module.exports = {
  createOrder,
  getOrderById,
  getOrders,
  updateOrderStatus,
  calculatePrice
};
