import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
} from "../controllers/category.controller.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router
  .route("/")
  .post(authenticate, upload.single("image"), createCategory)
  .get(getAllCategories);

router.route("/:id").delete(authenticate, deleteCategory);

export default router;
