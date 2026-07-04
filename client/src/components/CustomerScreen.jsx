import { useEffect, useMemo, useState } from 'react';
import { createOrder, getMenu, getOrder } from '../api';
import { formatPrice } from '../utils';

export default function CustomerScreen() {
  const [menu, setMenu] = useState(null);
  const [selectedPizzaId, setSelectedPizzaId] = useState('');
  const [selectedSizeId, setSelectedSizeId] = useState('');
  const [selectedToppingIds, setSelectedToppingIds] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [trackId, setTrackId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadMenu() {
      try {
        const data = await getMenu();
        setMenu(data);
        setSelectedPizzaId(data.pizzas[0]?.id || '');
        setSelectedSizeId(data.sizes[0]?.id || '');
      } catch (err) {
        setError(err.message);
      }
    }

    loadMenu();
  }, []);

  const estimatedPrice = useMemo(() => {
    if (!menu) {
      return 0;
    }

    let basePizzaTotal = 0;
    let sizeTotal = 0;
    let toppingTotal = 0;

    for (const item of cart) {
      basePizzaTotal += item.pizza.price;
      sizeTotal += item.size.price;
      toppingTotal += item.toppings.reduce((sum, topping) => sum + topping.price, 0);
    }

    const discount = cart.length >= 3 ? basePizzaTotal * 0.05 : 0;
    return basePizzaTotal + sizeTotal + toppingTotal - discount;
  }, [cart, menu]);

  function toggleTopping(toppingId) {
    setSelectedToppingIds((current) => {
      if (current.includes(toppingId)) {
        return current.filter((id) => id !== toppingId);
      }

      if (current.length >= 3) {
        setError('You can choose up to three toppings for each pizza.');
        return current;
      }

      setError('');
      return [...current, toppingId];
    });
  }

  function addPizzaToCart() {
    if (!menu) {
      return;
    }

    const pizza = menu.pizzas.find((item) => item.id === selectedPizzaId);
    const size = menu.sizes.find((item) => item.id === selectedSizeId);
    const toppings = selectedToppingIds.map((id) => menu.toppings.find((item) => item.id === id));

    if (!pizza || !size || toppings.some((item) => !item)) {
      setError('Please choose a valid pizza, size, and toppings.');
      return;
    }

    setCart((current) => [
      ...current,
      {
        localId: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
        pizza,
        size,
        toppings
      }
    ]);
    setSelectedToppingIds([]);
    setError('');
  }

  function removePizza(localId) {
    setCart((current) => current.filter((item) => item.localId !== localId));
  }

  async function handleCheckout() {
    try {
      setError('');
      const order = await createOrder({
        customerName,
        phone,
        deliveryAddress,
        pizzas: cart.map((item) => ({
          pizzaId: item.pizza.id,
          sizeId: item.size.id,
          toppingIds: item.toppings.map((topping) => topping.id)
        }))
      });

      setConfirmation(order);
      setCart([]);
      setCustomerName('');
      setPhone('');
      setDeliveryAddress('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleTrackOrder() {
    try {
      setError('');
      setTrackedOrder(await getOrder(trackId));
    } catch (err) {
      setTrackedOrder(null);
      setError(err.message);
    }
  }

  if (!menu) {
    return <section className="card">Loading menu...</section>;
  }

  return (
    <section className="card">
      <h2>Customer</h2>

      {error && <p className="error">{error}</p>}

      <div data-testid="menu-list" className="menu-list">
        <h3>Menu</h3>
        <div className="menu-grid">
          <div>
            <h4>Pizzas</h4>
            {menu.pizzas.map((pizza) => (
              <p key={pizza.id}>{pizza.name} - {formatPrice(pizza.price)}</p>
            ))}
          </div>
          <div>
            <h4>Sizes</h4>
            {menu.sizes.map((size) => (
              <p key={size.id}>{size.name} - {formatPrice(size.price)}</p>
            ))}
          </div>
          <div>
            <h4>Toppings</h4>
            {menu.toppings.map((topping) => (
              <p key={topping.id}>{topping.name} - {formatPrice(topping.price)}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="form-grid">
        <label>
          Pizza
          <select value={selectedPizzaId} onChange={(event) => setSelectedPizzaId(event.target.value)}>
            {menu.pizzas.map((pizza) => (
              <option key={pizza.id} value={pizza.id}>{pizza.name}</option>
            ))}
          </select>
        </label>

        <label>
          Size
          <select value={selectedSizeId} onChange={(event) => setSelectedSizeId(event.target.value)}>
            {menu.sizes.map((size) => (
              <option key={size.id} value={size.id}>{size.name}</option>
            ))}
          </select>
        </label>
      </div>

      <fieldset>
        <legend>Toppings - up to 3</legend>
        {menu.toppings.map((topping) => (
          <label className="checkbox-label" key={topping.id}>
            <input
              type="checkbox"
              checked={selectedToppingIds.includes(topping.id)}
              onChange={() => toggleTopping(topping.id)}
            />
            {topping.name}
          </label>
        ))}
      </fieldset>

      <button type="button" onClick={addPizzaToCart}>Add pizza to cart</button>

      <div data-testid="cart" className="cart">
        <h3>Cart</h3>
        {cart.length === 0 ? <p>The cart is empty.</p> : cart.map((item) => (
          <div className="cart-item" key={item.localId}>
            <span>{item.pizza.name} / {item.size.name} / {item.toppings.length ? item.toppings.map((t) => t.name).join(', ') : 'No toppings'}</span>
            <button type="button" onClick={() => removePizza(item.localId)}>Remove</button>
          </div>
        ))}
      </div>

      <div data-testid="order-summary-panel" className="summary-panel">
        <h3>Order Summary</h3>
        <p>Items: {cart.length}</p>
        <p>Estimated price: {formatPrice(estimatedPrice)}</p>
        <p className="note">The final price is calculated by the server after checkout.</p>
        {cart.length >= 3 && <p className="success">Personal rule applied: 5% discount on base pizza prices.</p>}
      </div>

      <div className="form-grid">
        <label>
          Customer name
          <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
        </label>
        <label>
          Phone
          <input value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
        <label className="wide-field">
          Delivery address
          <input value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} />
        </label>
      </div>

      <button data-testid="checkout-button" type="button" onClick={handleCheckout}>Simulate payment and create order</button>

      {confirmation && (
        <div data-testid="order-confirmation" className="confirmation">
          <h3>Order Confirmation</h3>
          <p>Order number: {confirmation.id}</p>
          <p>Status: {confirmation.status}</p>
          <p>Payment: {confirmation.paymentStatus}</p>
          <p>Total price from server: {formatPrice(confirmation.totalPrice)}</p>
        </div>
      )}

      <div className="track-box">
        <h3>Track Order Status</h3>
        <input placeholder="Order ID" value={trackId} onChange={(event) => setTrackId(event.target.value)} />
        <button type="button" onClick={handleTrackOrder}>Track</button>
        {trackedOrder && <p>Order {trackedOrder.id} status: {trackedOrder.status}</p>}
      </div>
    </section>
  );
}
