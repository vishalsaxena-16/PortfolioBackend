import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
    createCompany,
    getAllCompanies,
    getCompanyById,
    updateCompany,
    deleteCompany,
    getCompanyStats,
    addBlogToCompany,
    removeBlogFromCompany,
    getCompaniesByIndustry,
    getCompanyByName,
    getAllIndustries,
    getCompaniesWithBlogCount,
    searchCompanies,
    getRecentCompanies
} from "../controllers/company.controller.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Public Routes
router.route("/")
    .get(getAllCompanies);

router.route("/search")
    .get(searchCompanies);

router.route("/recent")
    .get(getRecentCompanies);

router.route("/industries")
    .get(getAllIndustries);

router.route("/with-blog-count")
    .get(getCompaniesWithBlogCount);

router.route("/industry/:industry")
    .get(getCompaniesByIndustry);

router.route("/name/:name")
    .get(getCompanyByName);

router.route("/:id")
    .get(getCompanyById);

router.route("/:id/stats")
    .get(getCompanyStats);

// Protected Routes
router.route("/")
    .post(authenticate, upload.single("logo"), createCompany);

router.route("/:id")
    .put(authenticate, upload.single("logo"), updateCompany)
    .delete(authenticate, deleteCompany);

// Blog-Company Relationship Routes
router.route("/blogs/add")
    .post(authenticate, addBlogToCompany);

router.route("/blogs/remove")
    .post(authenticate, removeBlogFromCompany);

export default router;