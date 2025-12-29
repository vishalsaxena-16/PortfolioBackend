import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
  createDrone,
  deleteDrone,
  getAllDrones,
  getDroneById,
  getDronesByCategory,
  updateDrone,
} from "../controllers/product.controller.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router
  .route("/")
  .post(authenticate, upload.array("images", 4), createDrone)
  .get(getAllDrones);

router
  .route("/:id")
  .get(getDroneById)
  .delete(authenticate, deleteDrone)
  .put(authenticate, updateDrone);

router.route("/category/:categoryId").get(getDronesByCategory);

export default router;
