import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

import {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  addCompanySection,
  getCompanySectionsForBlog,
  updateCompanySectionInBlog,
  deleteCompanySectionInBlog,
  moveCompanySection,
  reorderCompanySections,
} from "../controllers/blog.controller.js";

const router = Router();

// ✅ Blog CRUD routes - UPDATED FOR MULTIPLE FILES
router.route("/")
  .post(
    authenticate,
    upload.fields([
      { name: "bannerImage", maxCount: 1 },
      { name: "blogContents[0][image]", maxCount: 1 },
      { name: "blogContents[1][image]", maxCount: 1 },
      { name: "blogContents[2][image]", maxCount: 1 },
      { name: "blogContents[3][image]", maxCount: 1 },
      { name: "blogContents[4][image]", maxCount: 1 },
    ]),
    createBlog
  )
  .get(getAllBlogs);

router.route("/:id")
  .get(getBlogById)
  .put(
    authenticate,
    upload.fields([
      { name: "bannerImage", maxCount: 1 },
      { name: "blogContents[0][image]", maxCount: 1 },
      { name: "blogContents[1][image]", maxCount: 1 },
      { name: "blogContents[2][image]", maxCount: 1 },
      { name: "blogContents[3][image]", maxCount: 1 },
      { name: "blogContents[4][image]", maxCount: 1 },
    ]),
    updateBlog
  )
  .delete(authenticate, deleteBlog);

// ✅ Company section routes (UNCHANGED)
router.post("/:id/add-section", authenticate, addCompanySection);
router.get("/:id/sections", getCompanySectionsForBlog);
router.put("/section/:sectionId", authenticate, updateCompanySectionInBlog);
router.delete("/section/:sectionId", authenticate, deleteCompanySectionInBlog);
router.put("/section/:sectionId/move", authenticate, moveCompanySection);
router.put("/:id/sections/reorder", authenticate, reorderCompanySections);

export default router;