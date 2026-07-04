import { useState } from 'react';
import CustomerScreen from './components/CustomerScreen.jsx';
import EmployeeScreen from './components/EmployeeScreen.jsx';
import DeliveryScreen from './components/DeliveryScreen.jsx';

const tabs = [
  {
    id: 'customer',
    label: 'Customer',
    description: 'Create a pizza order and track order status'
  },
  {
    id: 'employee',
    label: 'Restaurant Employee',
    description: 'View active orders and update preparation status'
  },
  {
    id: 'delivery',
    label: 'Delivery Person',
    description: 'View ready orders and mark them as delivered'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('customer');

  return (
    <main className="app">
      <header className="app-header">
        <div className="header-badge">Pizza App</div>
        <h1>Pizza Ordering System</h1>
        <p>Homework 2 - Node.js, Express, REST API and React</p>
      </header>

      <nav className="tabs" aria-label="Application screens">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span>{tab.label}</span>
            <small>{tab.description}</small>
          </button>
        ))}
      </nav>

      <section className="tab-content">
        <div hidden={activeTab !== 'customer'}>
          <CustomerScreen />
        </div>

        <div hidden={activeTab !== 'employee'}>
          <EmployeeScreen />
        </div>

        <div hidden={activeTab !== 'delivery'}>
          <DeliveryScreen />
        </div>
      </section>
    </main>
  );
}