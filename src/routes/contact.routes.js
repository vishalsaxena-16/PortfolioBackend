import {
  createContact,
  deleteContact,
  getAllContacts,
  getContactById,
} from "../controllers/contact.controller.js";
import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.route("/").post(createContact).get(authenticate, getAllContacts);

router
  .route("/:id")
  .get(authenticate, getContactById)
  .delete(authenticate, deleteContact);

export default router;
