import { Router } from 'express';
import { Cart } from '../models/cart.model.js';
import { Ticket } from '../models/ticket.model.js';
import passport from 'passport';
import { authorize } from '../middlewares/authorize.js';

const router = Router();

router.post(
  '/:cid/purchase',
  passport.authenticate('current', { session: false }),
  authorize(['user']),
  async (req, res) => {
    try {
      const { cid } = req.params;
      const cart = await Cart.findById(cid).populate('products.product');
      if (!cart) return res.status(404).json({ message: 'Carrito no encontrado' });

      let total = 0;
      const outOfStock = [];

      // Verificar stock

      cart.products.forEach(item => {
        if (item.quantity > item.product.stock) {
          outOfStock.push(item.product);
        } else {
          total += item.quantity * item.product.price;
        }
      });

      if (outOfStock.length > 0) {
        return res.status(400).json({
          message: 'Algunos productos no tienen stock suficiente',
          products: outOfStock
        });
      }

      // Reducir stock de productos

      for (const item of cart.products) {
        item.product.stock -= item.quantity;
        await item.product.save();
      }

      // Generar ticket

      const ticket = await Ticket.create({
        code: `TICKET-${Date.now()}`,
        amount: total,
        purchaser: req.user.email,
        products: cart.products.map(item => ({
          product: item.product._id,
          quantity: item.quantity,
          price: item.product.price
        }))
      });

      // Vaciar carrito

      cart.products = [];
      await cart.save();

      res.json({ status: 'success', ticket });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

export default router;