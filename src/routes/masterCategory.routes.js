import express from "express";
import multer from "multer";
import {
  createMasterCategory,
  getAllMasterCategories,
  getMasterCategoryById,
  updateMasterCategory,
  deleteMasterCategory,
} from "../controllers/masterCategory.controller.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// ✅ Create Master Category
router.post("/", upload.single("image"), createMasterCategory);

// ✅ Get All Master Categories
router.get("/", getAllMasterCategories);

// ✅ Get Single Master Category
router.get("/:id", getMasterCategoryById);

// ✅ Update Master Category
router.put("/:id", upload.single("image"), updateMasterCategory);

// ✅ Delete Master Category
router.delete("/:id", deleteMasterCategory);

export default router;

