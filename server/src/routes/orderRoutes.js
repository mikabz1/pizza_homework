const express = require('express');
const {
  createOrder,
  getOrderById,
  getOrders,
  updateOrderStatus
} = require('../services/orderService');

const router = express.Router();

router.post('/orders', (req, res, next) => {
  try {
    const order = createOrder(req.body);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

router.get('/orders', (req, res, next) => {
  try {
    const orders = getOrders(req.query.status);
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
});

router.get('/orders/:id', (req, res, next) => {
  try {
    const order = getOrderById(req.params.id);
    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
});

router.patch('/orders/:id/status', (req, res, next) => {
  try {
    const order = updateOrderStatus(req.params.id, req.body.status);
    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
