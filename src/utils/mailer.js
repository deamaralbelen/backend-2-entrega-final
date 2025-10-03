import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const sendResetPasswordEmail = async (to, token) => {
  const resetLink = `${process.env.RESET_PASSWORD_URL}?token=${token}`;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject: 'Restablecer contraseña',
    html: `<p>Haz clic en el siguiente enlace para restablecer tu contraseña (expira en 1 hora):</p>
           <a href="${resetLink}">Restablecer contraseña</a>`
  };

  await transporter.sendMail(mailOptions);
};