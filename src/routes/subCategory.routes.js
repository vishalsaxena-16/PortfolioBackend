import express from "express";
import multer from "multer";
import {
  createSubCategory,
  getAllSubCategories,
  getSubCategoryById,
  updateSubCategory,
  deleteSubCategory,
} from "../controllers/subCategory.controller.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// ✅ Create SubCategory (with image + mainCategoryId)
router.post("/", upload.single("image"), createSubCategory);

// ✅ Get All SubCategories
router.get("/", getAllSubCategories);

// ✅ Get SubCategory by ID
router.get("/:id", getSubCategoryById);

// ✅ Update SubCategory
router.put("/:id", upload.single("image"), updateSubCategory);

// ✅ Delete SubCategory
router.delete("/:id", deleteSubCategory);

export default router;
