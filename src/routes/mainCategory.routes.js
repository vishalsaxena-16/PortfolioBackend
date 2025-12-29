import express from "express";
import multer from "multer";
import {
  createMainCategory,
  getAllMainCategories,
  getMainCategoryById,
  updateMainCategory,
  deleteMainCategory,
} from "../controllers/mainCategory.controller.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// ✅ Create Main Category (with image + masterCategoryId)
router.post("/", upload.single("image"), createMainCategory);

// ✅ Get All Main Categories
router.get("/", getAllMainCategories);

// ✅ Get Main Category by ID
router.get("/:id", getMainCategoryById);

// ✅ Update Main Category
router.put("/:id", upload.single("image"), updateMainCategory);

// ✅ Delete Main Category
router.delete("/:id", deleteMainCategory);

export default router;
