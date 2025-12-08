import { Router } from "express";

import {
  signUp,
  signIn,
  signOut,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js";
import auditMiddleware from "../middlewares/audit.middleware.js";
import {
  signUpValidation,
  signInValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  handleValidationErrors,
} from "../middlewares/validation.middleware.js";

const authRouter = Router();

authRouter.post(
  "/sign-up",
  signUpValidation,
  handleValidationErrors,
  auditMiddleware("USER_SIGNUP"),
  signUp
);
authRouter.post(
  "/sign-in",
  signInValidation,
  handleValidationErrors,
  auditMiddleware("USER_SIGNIN"),
  signIn
);
authRouter.post("/sign-out", auditMiddleware("USER_SIGNOUT"), signOut);

// Rutas de recuperación de contraseña
authRouter.post(
  "/forgot-password",
  forgotPasswordValidation,
  handleValidationErrors,
  auditMiddleware("PASSWORD_RESET_REQUEST"),
  forgotPassword
);
authRouter.post(
  "/reset-password",
  resetPasswordValidation,
  handleValidationErrors,
  auditMiddleware("PASSWORD_RESET"),
  resetPassword
);

export default authRouter;
