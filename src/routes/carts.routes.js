import { Router } from 'express';
import { Cart } from '../models/cart.model.js';
import passport from 'passport';
import { authorize } from '../middlewares/authorize.js';

const router = Router();

// POST /api/carts -> Crear un carrito vacío (solo user)
router.post(
  '/',
  passport.authenticate('current', { session: false }),
  authorize(['user']),
  async (req, res) => {
    try {
      const newCart = await Cart.create({ products: [] });
      res.status(201).json({ status: 'success', payload: newCart });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }
);

// GET /api/carts/:cid -> Obtener un carrito con populate
router.get('/:cid', async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await Cart.findById(cid).populate('products.product').lean();
    if (!cart) return res.status(404).json({ status: 'error', message: 'Carrito no encontrado' });
    res.json({ status: 'success', payload: cart });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// POST /api/carts/:cid/products/:pid -> agregar producto al carrito (solo user)
router.post(
  '/:cid/products/:pid',
  passport.authenticate('current', { session: false }),
  authorize(['user']),
  async (req, res) => {
    try {
      const { cid, pid } = req.params;
      const { quantity = 1 } = req.body;

      const cart = await Cart.findById(cid);
      if (!cart) return res.status(404).json({ status: 'error', message: 'Carrito no encontrado' });

      const productInCart = cart.products.find(p => p.product.toString() === pid);
      if (productInCart) {
        productInCart.quantity += quantity;
      } else {
        cart.products.push({ product: pid, quantity });
      }

      await cart.save();
      res.json({ status: 'success', payload: cart });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }
);

// DELETE /api/carts/:cid/products/:pid -> eliminar un producto del carrito
router.delete('/:cid/products/:pid', async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const cart = await Cart.findById(cid);
    if (!cart) return res.status(404).json({ status: 'error', message: 'Carrito no encontrado' });

    cart.products = cart.products.filter(p => p.product.toString() !== pid);
    await cart.save();

    res.json({ status: 'success', payload: cart });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// PUT /api/carts/:cid -> actualizar TODOS los productos del carrito
router.put('/:cid', async (req, res) => {
  try {
    const { cid } = req.params;
    const { products } = req.body; // [{ product, quantity }]
    const cart = await Cart.findByIdAndUpdate(
      cid,
      { products },
      { new: true }
    ).populate('products.product');

    if (!cart) return res.status(404).json({ status: 'error', message: 'Carrito no encontrado' });

    res.json({ status: 'success', payload: cart });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// PUT /api/carts/:cid/products/:pid -> actualizar cantidad de un producto
router.put('/:cid/products/:pid', async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity } = req.body;

    const cart = await Cart.findById(cid);
    if (!cart) return res.status(404).json({ status: 'error', message: 'Carrito no encontrado' });

    const productInCart = cart.products.find(p => p.product.toString() === pid);
    if (!productInCart) return res.status(404).json({ status: 'error', message: 'Producto no encontrado en carrito' });

    productInCart.quantity = quantity;
    await cart.save();

    res.json({ status: 'success', payload: cart });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// DELETE /api/carts/:cid -> vaciar carrito
router.delete('/:cid', async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await Cart.findByIdAndUpdate(
      cid,
      { products: [] },
      { new: true }
    );
    if (!cart) return res.status(404).json({ status: 'error', message: 'Carrito no encontrado' });

    res.json({ status: 'success', payload: cart });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

export default router;