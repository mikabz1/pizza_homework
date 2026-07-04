import { useState } from 'react';
import { getOrdersByStatus, updateOrderStatus } from '../api';

export default function DeliveryScreen() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadOrders() {
    try {
      setError('');
      setOrders(await getOrdersByStatus('ready'));
    } catch (err) {
      setError(err.message);
    }
  }

  async function markDelivered(orderId) {
    try {
      setError('');
      await updateOrderStatus(orderId, 'delivered');
      setMessage(`Order ${orderId} was marked as delivered.`);
      await loadOrders();
    } catch (err) {
      setError(err.message);
      setMessage('');
    }
  }

  return (
    <section className="card">
      <h2>Delivery Person</h2>
      <button type="button" onClick={loadOrders}>Load ready orders</button>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <div data-testid="delivery-orders" className="orders-list">
        {orders.length === 0 ? <p>No ready orders loaded.</p> : orders.map((order) => (
          <div className="order-card" key={order.id}>
            <h3>Order #{order.id}</h3>
            <p>Customer: {order.customerName}</p>
            <p>Phone: {order.phone}</p>
            <p>Address: {order.deliveryAddress}</p>
            <button type="button" onClick={() => markDelivered(order.id)}>Mark as delivered</button>
          </div>
        ))}
      </div>
    </section>
  );
}
