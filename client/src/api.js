const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Request failed.');
  }

  return data;
}

export function getMenu() {
  return request('/api/menu');
}

export function createOrder(orderData) {
  return request('/api/orders', {
    method: 'POST',
    body: JSON.stringify(orderData)
  });
}

export function getOrder(orderId) {
  return request(`/api/orders/${orderId}`);
}

export function getOrdersByStatus(status) {
  return request(`/api/orders?status=${status}`);
}

export function updateOrderStatus(orderId, status) {
  return request(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  });
}
