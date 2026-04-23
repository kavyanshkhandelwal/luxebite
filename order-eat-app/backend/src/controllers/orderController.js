const { Order, Restaurant, User } = require('../models');
const { body, validationResult } = require('express-validator');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create order and payment intent
const createCheckoutSession = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const auth0Id = req.auth.payload.sub;
    const user = await User.findOne({ where: { auth0Id } });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const {
      restaurantId,
      cartItems,
      deliveryDetails,
      totalAmount,
    } = req.body;

    // Verify restaurant exists
    const restaurant = await Restaurant.findByPk(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Create order
    const order = await Order.create({
      userId: user.id,
      restaurantId,
      cartItems,
      deliveryDetails,
      totalAmount,
      status: 'placed',
    });

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      metadata: {
        orderId: order.id.toString(),
        restaurantId: restaurantId.toString(),
      },
      line_items: cartItems.map(item => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      })),
      success_url: `${process.env.FRONTEND_URL}/order-status?success=true`,
      cancel_url: `${process.env.FRONTEND_URL}/order-status?success=false`,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Stripe webhook handler
const stripeWebhook = async (req, res) => {
  let event;

  try {
    const sig = req.headers['stripe-signature'];
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.log('Webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata.orderId;

    try {
      await Order.update(
        { status: 'paid' },
        { where: { id: orderId } }
      );
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  }

  res.json({ received: true });
};

// Get user orders
const getMyOrders = async (req, res) => {
  try {
    const auth0Id = req.auth.payload.sub;
    const user = await User.findOne({ where: { auth0Id } });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const orders = await Order.findAll({
      where: { userId: user.id },
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['id', 'restaurantName', 'city', 'country', 'imageUrl']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    console.error('Error getting orders:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  createCheckoutSession,
  stripeWebhook,
  getMyOrders,
};
