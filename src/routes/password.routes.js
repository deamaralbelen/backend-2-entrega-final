import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/user.model.js';
import { createHash, isValidPassword } from '../utils/hash.js';
import { sendResetPasswordEmail } from '../utils/mailer.js';
import dotenv from 'dotenv';
dotenv.config();

const router = Router();

// POST /password/forgot -> solicitar reset
router.post('/forgot', async (req, res) => {
  const { email } = req.body;
  const user = await UserModel.findOne({ email });
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

  const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
  await sendResetPasswordEmail(email, token);

  res.json({ message: 'Correo de recuperación enviado' });
});

// POST /password/reset -> cambiar contraseña
router.post('/reset', async (req, res) => {
  const { token, newPassword } = req.body;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findOne({ email: payload.email });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    // No permitir la misma contraseña
    if (isValidPassword(user, newPassword)) {
      return res.status(400).json({ message: 'No puedes usar la misma contraseña anterior' });
    }

    user.password = createHash(newPassword);
    await user.save();

    res.json({ message: 'Contraseña restablecida correctamente' });
  } catch (err) {
    res.status(400).json({ message: 'Token inválido o expirado' });
  }
});

export default router;