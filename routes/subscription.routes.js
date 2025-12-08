import { Router } from "express";
import authorize from "../middlewares/auth.middleware.js";
import auditMiddleware from "../middlewares/audit.middleware.js";
import {
  createSubscriptionValidation,
  handleValidationErrors,
  idParamValidation,
} from "../middlewares/validation.middleware.js";
import {
  createSubscription,
  getUserSubscriptions,
} from "../controllers/subscription.controller.js";

const subscriptionRouter = Router();

subscriptionRouter.get("/", (req, res) =>
  res.send({ title: "GET all subscriptions" })
);

subscriptionRouter.get(
  "/:id",
  idParamValidation,
  handleValidationErrors,
  (req, res) => res.send({ title: "GET subscription details" })
);

subscriptionRouter.post(
  "/",
  authorize,
  createSubscriptionValidation,
  handleValidationErrors,
  auditMiddleware("SUBSCRIPTION_CREATE"),
  createSubscription
);

subscriptionRouter.put("/:id", (req, res) =>
  res.send({ title: "UPDATE subscription" })
);

subscriptionRouter.delete("/:id", (req, res) =>
  res.send({ title: "DELETE subscription" })
);

subscriptionRouter.get("/user/:id", authorize, getUserSubscriptions);

subscriptionRouter.put("/:id/cancel", (req, res) =>
  res.send({ title: "CANCEL subscription" })
);

subscriptionRouter.get("/upcoming-renewals", (req, res) =>
  res.send({ title: "GET upcoming renewals" })
);

export default subscriptionRouter;
