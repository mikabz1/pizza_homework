# Pizza Ordering System - Homework 2

## Students

Student 1 Full Name: Michael Benzekri  
Student 1 ID: 315262329

## Repository Link

Repository link: https://github.com/mikabz1/pizza_homework

## Project Description

This project is a simple pizza ordering system based on the UML design from Homework 1.
The system includes a Node.js + Express server, a REST API, and a React client.
Orders are saved in memory only. There is no database in this homework.

The system supports three user types:

1. Customer - views the menu, builds an order, performs simulated payment, creates an order, and tracks order status.
2. Restaurant Employee - views active orders and updates their status from `new` to `preparing` and from `preparing` to `ready`.
3. Delivery Person - views orders that are ready for delivery and updates them to `delivered`.

## Project Structure

```text
pizza_app_315262329/
├── server/
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── data/
│       │   └── menu.js
│       ├── routes/
│       │   ├── menuRoutes.js
│       │   └── orderRoutes.js
│       ├── services/
│       │   └── orderService.js
│       └── utils/
│           └── errors.js
├── client/
│   ├── package.json
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── main.jsx
│       ├── styles.css
│       ├── utils.js
│       └── components/
│           ├── CustomerScreen.jsx
│           ├── EmployeeScreen.jsx
│           └── DeliveryScreen.jsx
└── README.md
```

## Server Installation and Running

Open a terminal in the `server` folder:

```bash
cd server
npm install
npm start
```

The server uses the environment variable `PORT`.
If `PORT` is not defined, the server runs on:

```text
http://localhost:3001
```

### Server API Routes

```text
GET    /api/menu
POST   /api/orders
GET    /api/orders/:id
GET    /api/orders?status=<status>
PATCH  /api/orders/:id/status
```

## Client Installation and Running

Open a second terminal in the `client` folder:

```bash
cd client
npm install
npm run dev
```

The client usually runs on:

```text
http://localhost:5173
```

The client sends API requests to:

```text
http://localhost:3001
```

If needed, this can be changed by setting `VITE_API_URL`.

## Build Command

To build the React client:

```bash
cd client
npm run build
```

## Where is the price calculated and why?

The final price is calculated in the server, inside:

```text
server/src/services/orderService.js
```

The server calculates the price because the server is the source of truth.
The client can show an estimated price, but the system must not trust a price that comes from the browser.
This prevents users from changing the total price manually before sending the order.

## Personal Rule

The personal rule is based on the last digit of the submitting student ID.

Student ID: `315262329`  
Last digit: `9`

Rule:

> In an order of three or more pizzas, there is a 5% discount on the base pizza prices only.

The discount does not apply to pizza size prices or toppings.

This rule is implemented in:

```text
server/src/services/orderService.js
```

Function:

```text
calculatePrice()
```

The client also displays an estimated price using the same idea, but the final official price always comes from the server.

## Changes from Homework 1

In Homework 1, `Payment` was modeled as a separate class in the UML design.
In this implementation, payment is simulated and stored as a simple field inside the order:

```text
paymentStatus: "paid"
```

This change was made because the assignment does not require real payment processing or saving real credit card details.

## Answers to Required Questions

### 1. What is the difference between the client side and the server side in your system?

The client side is the React user interface. It displays the menu, cart, forms, employee screen, and delivery screen.
The server side is the Node.js + Express API. It validates input, calculates prices, saves orders in memory, and updates order statuses.

### 2. Where is the total price calculated and why?

The total price is calculated on the server in `orderService.js`.
This is important because the server must not trust prices sent from the browser.

### 3. What happens when a customer sends an invalid order?

The server rejects the request and returns HTTP status code `400` with a clear error message.
Examples of invalid orders are missing customer name, missing phone, missing delivery address, no pizzas, invalid pizza id, invalid size id, or more than three toppings on one pizza.

### 4. What happens after the simulated payment succeeds?

After the simulated payment succeeds, the client sends the order to the server.
The server validates the order, calculates the final price, saves the order in memory, sets `paymentStatus` to `paid`, sets the order status to `new`, and returns an order confirmation with the order ID.

### 5. What is your personal rule?

The personal rule is: if an order contains three or more pizzas, the customer receives a 5% discount on the base pizza prices only.
The discount does not apply to sizes or toppings.

### 6. What was the most challenging part of the exercise?

The most challenging part was making sure that the server validates all input correctly and allows only legal order status transitions.

### 7. What is one design decision you made and why?

One design decision was to keep all order logic in `orderService.js` instead of putting it directly inside the route files.
This keeps the routes simple and makes the validation, price calculation, and status update logic easier to understand and maintain.

## Status Transitions

The legal order status flow is:

```text
new -> preparing -> ready -> delivered
```

The server does not allow skipping a status.
For example, changing directly from `new` to `ready` returns HTTP status code `409`.

## Submission Notes

The final ZIP file should be named:

```text
pizza_app_315262329.zip
```

Do not submit:

- `node_modules`
- `dist`
- secret files
- temporary files
