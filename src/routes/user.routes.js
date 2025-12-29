import { Router } from "express";
import {
  deleteUser,
  formData,
  getCurrentUser,
  getFormData,
  getUserById,
  getUsers,
  loginUser,
  logoutUser,
  registerUser,
} from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router.route("/register").post(upload.single("profileImage"), registerUser);
router.route("/login").post(loginUser);
router.route("/logout").post(logoutUser);

//secured routes
router.route("/current-user").get(authenticate, getCurrentUser);
router.route("/allusers").get(authenticate, getUsers);
router.route("/user/:userId").get(authenticate, getUserById);
router.route("/delete-user/:userId").delete(
  authenticate,

  deleteUser
);

router.route("/form-data").post(formData).get(getFormData);

export default router;
