import { useState } from 'react';
import { getOrdersByStatus, updateOrderStatus } from '../api';
import { formatPrice, pizzaDescription } from '../utils';

export default function EmployeeScreen() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadOrders() {
    try {
      setError('');
      const newOrders = await getOrdersByStatus('new');
      const preparingOrders = await getOrdersByStatus('preparing');
      setOrders([...newOrders, ...preparingOrders]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function moveOrder(order) {
    const nextStatus = order.status === 'new' ? 'preparing' : 'ready';

    try {
      setError('');
      await updateOrderStatus(order.id, nextStatus);
      setMessage(`Order ${order.id} updated to ${nextStatus}.`);
      await loadOrders();
    } catch (err) {
      setError(err.message);
      setMessage('');
    }
  }

  return (
    <section className="card">
      <h2>Restaurant Employee</h2>
      <button type="button" onClick={loadOrders}>Load active orders</button>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <div data-testid="employee-orders" className="orders-list">
        {orders.length === 0 ? <p>No active orders loaded.</p> : orders.map((order) => (
          <div className="order-card" key={order.id}>
            <h3>Order #{order.id}</h3>
            <p>Customer: {order.customerName}</p>
            <p>Status: {order.status}</p>
            <p>Total: {formatPrice(order.totalPrice)}</p>
            <ul>
              {order.pizzas.map((pizza, index) => (
                <li key={`${order.id}-${index}`}>{pizzaDescription(pizza)}</li>
              ))}
            </ul>
            <button type="button" onClick={() => moveOrder(order)}>
              Move to {order.status === 'new' ? 'preparing' : 'ready'}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
