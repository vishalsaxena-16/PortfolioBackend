// generator client {
//   provider = "prisma-client-js"
// }

// datasource db {
//   provider = "mysql"
//   url      = env("DATABASE_URL")
// }

// enum Role {
//   ADMIN
// }

// // USER MODEL
// model User {
//   id         String   @id @default(uuid())
//   email      String   @unique
//   name       String?
//   password   String
//   role       Role
//   blogs      Blog[]
//   created_at DateTime @default(now())
// }

// // COMPANY MODEL
// model Company {
//   id           String   @id @default(uuid())
//   name         String
//   logoUrl      String?
//   logoPublicId String?
//   description  String   @db.Text
//   website      String?
//   email        String?
//   phone        String?
//   address      String?
//   city         String?
//   state        String?
//   country      String?
//   industry     String?
//   foundedYear  Int?
//   employees    String?
//   blogs        Blog[]   @relation("BlogCompanies")
//   created_at   DateTime @default(now())
//   updated_at   DateTime @updatedAt
// }

// // BLOG MODEL
// model Blog {
//   id              String           @id @default(uuid())
//   imageUrl        String
//   publicId        String
//   title           String
//   slug            String?          @unique
//   excerpt         String?          @db.Text
//   overview        String?          @db.Text
//   importance      String?          @db.Text
//   para1           String?          @db.Text
//   para2           String?          @db.Text
//   para3           String?          @db.Text
//   para4           String?          @db.Text
//   tableOfContents String?          @db.Text
//   metaTitle       String?
//   metaDescription String?
//   content         String           @db.LongText
//   author          String
//   companies       Company[]        @relation("BlogCompanies")
//   User            User?            @relation(fields: [userId], references: [id])
//   userId          String?
//   companySections CompanySection[]
//   created_at      DateTime         @default(now())
//   updated_at      DateTime         @updatedAt
// }

// // COMPANY SECTION MODEL
// model CompanySection {
//   id          String   @id @default(uuid())
//   title       String
//   description String?  @db.Text
//   rating      Int?     @default(0)
//   order       Int?     @default(0)
//   blogId      String
//   blog        Blog     @relation(fields: [blogId], references: [id])
//   created_at  DateTime @default(now())
//   updated_at  DateTime @updatedAt
// }

// // CONTACT MODEL
// model Contact {
//   id        String   @id @default(uuid())
//   name      String
//   email     String
//   phone     String
//   subject   String
//   message   String
//   createdAt DateTime @default(now())
// }

// // SIGNUP DATA MODEL
// model SignUpData {
//   id        String   @id @default(uuid())
//   email     String   @unique
//   whatsapp  String?  @unique
//   briefInfo String?
//   createdAt DateTime @default(now())
// }

// // MASTER CATEGORY (Top Level - e.g., "Services")
// model MasterCategory {
//   id             String         @id @default(uuid())
//   name           String
//   description    String?
//   image          String? // ✅ Single field name (aapke controller ke hisaab se)
//   publicId       String?
//   mainCategories MainCategory[] // ✅ Cascade automatically through relation
//   createdAt      DateTime       @default(now()) // ✅ camelCase (consistent)
//   updatedAt      DateTime       @updatedAt

//   @@map("master_categories")
// }

// // MAIN CATEGORY (Second Level - e.g., "Home Services")
// model MainCategory {
//   id               String         @id @default(uuid())
//   name             String
//   description      String?
//   image            String? // ✅ Single field name
//   publicId         String?
//   masterCategoryId String
//   masterCategory   MasterCategory @relation(fields: [masterCategoryId], references: [id], onDelete: Cascade)
//   subCategories    SubCategory[]
//   createdAt        DateTime       @default(now())
//   updatedAt        DateTime       @updatedAt

//   @@map("main_categories")
// }

// // SUB CATEGORY (Third Level - e.g., "Cleaning", "Repair")
// model SubCategory {
//   id             String       @id @default(uuid())
//   name           String
//   description    String?
//   image          String? // ✅ Single field name
//   publicId       String?
//   mainCategoryId String
//   mainCategory   MainCategory @relation(fields: [mainCategoryId], references: [id], onDelete: Cascade)
//   createdAt      DateTime     @default(now())
//   updatedAt      DateTime     @updatedAt

//   @@map("sub_categories")
// }


// import prisma from "../prismaClient.js";
// import { ApiError } from "../utils/ApiError.js";
// import { ApiResponse } from "../utils/ApiResponse.js";
// import { asyncHandler } from "../utils/asyncHandler.js";
// import { deleteOnCloudinary, uploadOnCloudinary } from "../utils/cloudinary.js";

// const slugify = (text) => {
//   return text
//     .toString()
//     .toLowerCase()
//     .replace(/\s+/g, "-")
//     .replace(/[^\w-]+/g, "")
//     .replace(/--+/g, "-")
//     .replace(/^-+/, "")
//     .replace(/-+$/, "");
// };

// // ✅ Create Blog
// const createBlog = asyncHandler(async (req, res) => {
//   const {
//     title,
//     content,
//     author,
//     metaTitle,
//     metaDescription,
//     slug,
//     excerpt,
//     overview,
//     importance,
//     para1,
//     para2,
//     para3,
//     para4,
//     tableOfContents,
//     companyIds,
//   } = req.body;

//   if (!title || !content) throw new ApiError(400, "Title and content are required");

//   let imageUrl = null;
//   let publicId = null;

//   if (req.file) {
//     const uploadedImage = await uploadOnCloudinary(req.file.path, "blogs");
//     imageUrl = uploadedImage?.secure_url;
//     publicId = uploadedImage?.public_id;
//   }

//   let companyConnection = {};
//   if (companyIds) {
//     const arr = Array.isArray(companyIds) ? companyIds : companyIds.split(",");
//     companyConnection = { connect: arr.map((id) => ({ id: id.trim() })) };
//   }

//   const blog = await prisma.blog.create({
//     data: {
//       title,
//       content,
//       imageUrl,
//       publicId,
//       author,
//       metaTitle: metaTitle || title,
//       metaDescription: metaDescription || content.substring(0, 160),
//       slug: slug ? slugify(slug) : slugify(title),
//       excerpt,
//       overview,
//       importance,
//       para1,
//       para2,
//       para3,
//       para4,
//       tableOfContents,
//       companies: companyConnection,
//     },
//     include: { companies: true, companySections: true },
//   });

//   res.status(201).json(new ApiResponse(201, blog, "Blog created successfully"));
// });

// // ✅ Get All Blogs
// const getAllBlogs = asyncHandler(async (req, res) => {
//   const blogs = await prisma.blog.findMany({
//     include: { companies: true, companySections: true },
//     orderBy: { created_at: "desc" },
//   });

//   res.status(200).json(new ApiResponse(200, blogs, "Blogs retrieved successfully"));
// });

// // ✅ Get Single Blog
// const getBlogById = asyncHandler(async (req, res) => {
//   const { id } = req.params;

//   const blog = await prisma.blog.findFirst({
//     where: { OR: [{ id }, { slug: id }] },
//     include: { companies: true, companySections: true },
//   });

//   if (!blog) throw new ApiError(404, "Blog not found");

//   res.status(200).json(new ApiResponse(200, blog, "Blog retrieved successfully"));
// });

// // ✅ Update Blog
// const updateBlog = asyncHandler(async (req, res) => {
//   const { id } = req.params;
//   const {
//     title,
//     content,
//     author,
//     metaTitle,
//     metaDescription,
//     slug,
//     excerpt,
//     overview,
//     importance,
//     para1,
//     para2,
//     para3,
//     para4,
//     tableOfContents,
//     companyIds,
//   } = req.body;

//   const blog = await prisma.blog.findUnique({ where: { id } });
//   if (!blog) throw new ApiError(404, "Blog not found");

//   let imageUrl = blog.imageUrl;
//   let publicId = blog.publicId;

//   if (req.file) {
//     const uploadedImage = await uploadOnCloudinary(req.file.path, "blogs");
//     imageUrl = uploadedImage?.secure_url;
//     publicId = uploadedImage?.public_id;
//   }

//   let companyConnection = {};
//   if (companyIds) {
//     const arr = Array.isArray(companyIds) ? companyIds : companyIds.split(",");
//     companyConnection = { set: arr.map((id) => ({ id: id.trim() })) };
//   }

//   const updated = await prisma.blog.update({
//     where: { id },
//     data: {
//       title: title || blog.title,
//       content: content || blog.content,
//       imageUrl,
//       publicId,
//       author: author || blog.author,
//       metaTitle: metaTitle || blog.metaTitle,
//       metaDescription: metaDescription || blog.metaDescription,
//       slug: slug ? slugify(slug) : blog.slug,
//       excerpt,
//       overview,
//       importance,
//       para1,
//       para2,
//       para3,
//       para4,
//       tableOfContents,
//       companies: companyConnection,
//     },
//     include: { companies: true, companySections: true },
//   });

//   res.status(200).json(new ApiResponse(200, updated, "Blog updated successfully"));
// });

// // ✅ Delete Blog
// const deleteBlog = asyncHandler(async (req, res) => {
//   const { id } = req.params;
//   const blog = await prisma.blog.findUnique({ where: { id } });
//   if (!blog) throw new ApiError(404, "Blog not found");

//   await deleteOnCloudinary(blog.publicId);
//   await prisma.blog.delete({ where: { id } });

//   res.status(200).json(new ApiResponse(200, null, "Blog deleted successfully"));
// });

// /* === COMPANY SECTION CONTROLLERS CURD Operations === */
// // ✅ Add new section
// const addCompanySection = asyncHandler(async (req, res) => {
//   const { id } = req.params;
//   const { title, description, rating } = req.body;

//   if (!title) throw new ApiError(400, "Title is required");

//   const blog = await prisma.blog.findUnique({ where: { id } });
//   if (!blog) throw new ApiError(404, "Blog not found");

//   // Get max order number for this blog
//   const maxOrder = await prisma.companySection.aggregate({
//     where: { blogId: id },
//     _max: { order: true },
//   });

//   const nextOrder = (maxOrder._max.order || 0) + 10;

//   const section = await prisma.companySection.create({
//     data: {
//       title,
//       description,
//       rating: rating ? Number(rating) : 0,
//       blogId: id,
//       order: nextOrder, // ✅ auto order
//     },
//   });

//   res.status(201).json(new ApiResponse(201, section, "Company section added"));
// });

// // ✅ Get all company sections for a blog (sorted)
// const getCompanySectionsForBlog = asyncHandler(async (req, res) => {
//   const { id } = req.params;

//   const sections = await prisma.companySection.findMany({
//     where: { blogId: id },
//     orderBy: { order: "asc" }, // ✅ sort by order instead of created_at
//   });

//   res
//     .status(200)
//     .json(new ApiResponse(200, sections, "Company sections retrieved"));
// });

// // ✅ Update company section
// const updateCompanySectionInBlog = asyncHandler(async (req, res) => {
//   const { sectionId } = req.params;
//   const { title, description, rating } = req.body;

//   const section = await prisma.companySection.findUnique({
//     where: { id: sectionId },
//   });
//   if (!section) throw new ApiError(404, "Section not found");

//   const updated = await prisma.companySection.update({
//     where: { id: sectionId },
//     data: {
//       title: title ?? section.title,
//       description: description ?? section.description,
//       rating: rating ?? section.rating,
//     },
//   });

//   res.status(200).json(new ApiResponse(200, updated, "Company section updated"));
// });

// // ✅ Delete company section
// const deleteCompanySectionInBlog = asyncHandler(async (req, res) => {
//   const { sectionId } = req.params;

//   const section = await prisma.companySection.findUnique({
//     where: { id: sectionId },
//   });
//   if (!section) throw new ApiError(404, "Section not found");

//   await prisma.companySection.delete({ where: { id: sectionId } });

//   res.status(200).json(new ApiResponse(200, null, "Company section deleted"));
// });

// // ✅ Move section (up / down)
// const moveCompanySection = asyncHandler(async (req, res) => {
//   const { sectionId } = req.params;
//   const { direction } = req.body; // "up" | "down"

//   const section = await prisma.companySection.findUnique({
//     where: { id: sectionId },
//   });
//   if (!section) throw new ApiError(404, "Section not found");

//   const siblings = await prisma.companySection.findMany({
//     where: { blogId: section.blogId },
//     orderBy: { order: "asc" },
//   });

//   const index = siblings.findIndex((s) => s.id === sectionId);
//   if (index === -1) throw new ApiError(404, "Invalid section position");

//   // Determine target index
//   let targetIndex = index;
//   if (direction === "up" && index > 0) targetIndex = index - 1;
//   else if (direction === "down" && index < siblings.length - 1)
//     targetIndex = index + 1;
//   else
//     return res
//       .status(200)
//       .json(new ApiResponse(200, section, "No move possible"));

//   // Swap order values
//   const targetSection = siblings[targetIndex];
//   const currentOrder = section.order;
//   const targetOrder = targetSection.order;

//   await prisma.$transaction([
//     prisma.companySection.update({
//       where: { id: section.id },
//       data: { order: targetOrder },
//     }),
//     prisma.companySection.update({
//       where: { id: targetSection.id },
//       data: { order: currentOrder },
//     }),
//   ]);

//   // 🧩 Normalize order (1,2,3,4...) to keep clean DB
//   const reordered = await prisma.companySection.findMany({
//     where: { blogId: section.blogId },
//     orderBy: { order: "asc" },
//   });

//   await Promise.all(
//     reordered.map((sec, idx) =>
//       prisma.companySection.update({
//         where: { id: sec.id },
//         data: { order: idx + 1 },
//       })
//     )
//   );

//   res.status(200).json(
//     new ApiResponse(200, null, "Section moved and order updated successfully")
//   );
// });

// // ✅ Bulk reorder company sections (Save final order from admin panel)
// const reorderCompanySections = asyncHandler(async (req, res) => {
//   const { id } = req.params; // blogId
//   const { sections } = req.body; // [{id, order}, ...]

//   if (!Array.isArray(sections)) {
//     throw new ApiError(400, "Invalid format — expected array of {id, order}");
//   }

//   // Validate that blog exists
//   const blog = await prisma.blog.findUnique({ where: { id } });
//   if (!blog) throw new ApiError(404, "Blog not found");

//   // Update all orders
//   await Promise.all(
//     sections.map((s, idx) =>
//       prisma.companySection.update({
//         where: { id: s.id },
//         data: { order: s.order ?? idx + 1 },
//       })
//     )
//   );

//   res
//     .status(200)
//     .json(new ApiResponse(200, null, "Company section order updated successfully"));
// });

// export {
//   createBlog,
//   getAllBlogs,
//   getBlogById,
//   updateBlog,
//   deleteBlog,
//   addCompanySection,
//   getCompanySectionsForBlog,
//   updateCompanySectionInBlog,
//   deleteCompanySectionInBlog,
//   moveCompanySection,
//   reorderCompanySections,
// };

// import { Router } from "express";
// import { authenticate } from "../middlewares/auth.middleware.js";
// import { upload } from "../middlewares/multer.middleware.js";

// import {
//   createBlog,
//   getAllBlogs,
//   getBlogById,
//   updateBlog,
//   deleteBlog,
//   addCompanySection,
//   getCompanySectionsForBlog,
//   updateCompanySectionInBlog,
//   deleteCompanySectionInBlog,
//   moveCompanySection,
//   reorderCompanySections,
// } from "../controllers/blog.controller.js";

// const router = Router();

// // ✅ Blog CRUD routes
// router.route("/")
//   .post(upload.single("imageUrl"), createBlog)
//   .get(getAllBlogs);

// router.route("/:id")
//   .get(getBlogById)
//   .put(authenticate, upload.single("imageUrl"), updateBlog)
//   .delete(authenticate, deleteBlog);

// // ✅ Company section routes
// router.post("/:id/add-section", authenticate, addCompanySection);
// router.get("/:id/sections", getCompanySectionsForBlog);
// router.put("/section/:sectionId", authenticate, updateCompanySectionInBlog);
// router.delete("/section/:sectionId", authenticate, deleteCompanySectionInBlog);
// router.put("/section/:sectionId/move", authenticate, moveCompanySection);
// router.put("/:id/sections/reorder", authenticate, reorderCompanySections);




// export default router;