import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteOnCloudinary, uploadOnCloudinary } from "../utils/cloudinary.js";

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
};

/* = CREATE BLOG UPDATED WITH NEW FIELDS = */

const createBlog = asyncHandler(async (req, res) => {
  const {
    bannerTitle,
    bannerDescription, // ⭐ NEW
    slug,
    para1,
    para2,
    para3,
    para4,
    companyIds,
    blogContents
  } = req.body;

  if (!bannerTitle) throw new ApiError(400, "Banner title is required");

  // Banner image upload
  let bannerImageUrl = null;
  let bannerPublicId = null;

  if (req.files?.bannerImage) {
    const uploadedImage = await uploadOnCloudinary(
      req.files.bannerImage[0].path,
      "blogs/banner"
    );
    bannerImageUrl = uploadedImage?.secure_url;
    bannerPublicId = uploadedImage?.public_id;
  }

  // Parse blog contents
  let parsedBlogContents = [];
  try {
    parsedBlogContents =
      typeof blogContents === "string"
        ? JSON.parse(blogContents)
        : blogContents || [];
  } catch (error) {
    throw new ApiError(400, "Invalid blog contents format");
  }

  // Build blog contents array
  const blogContentData = await Promise.all(
    parsedBlogContents.map(async (content, index) => {
      let imageUrl = null;
      let publicId = null;

      const contentImageFile =
        req.files[`blogContents[${index}][image]`]?.[0];

      if (contentImageFile) {
        const uploadedImage = await uploadOnCloudinary(
          contentImageFile.path,
          "blogs/content"
        );
        imageUrl = uploadedImage.secure_url;
        publicId = uploadedImage.public_id;
      } else if (content.existingImageUrl) {
        imageUrl = content.existingImageUrl;
      }

      return {
        title: content.title,
        author: content.author,
        content: content.content,
        imageUrl,
        publicId,
        metaTitle: content.metaTitle,
        metaDescription: content.metaDescription,
        startDate: content.startDate ? new Date(content.startDate) : null,
        endDate: content.endDate ? new Date(content.endDate) : null,
        topServices: content.topServices || [],
        testimonial: content.testimonial || null,
        websiteLink: content.websiteLink || null,   // ⭐ NEW FIELD
        order: index
      };
    })
  );

  // Company connection
  let companyConnection = {};
  if (companyIds) {
    const arr = Array.isArray(companyIds)
      ? companyIds
      : companyIds.split(",");
    companyConnection = { connect: arr.map((id) => ({ id: id.trim() })) };
  }

  // Create Blog
  const blog = await prisma.blog.create({
    data: {
      bannerTitle,
      bannerDescription, // ⭐ NEW
      bannerImageUrl,
      bannerPublicId,
      slug: slug ? slugify(slug) : slugify(bannerTitle),
      para1,
      para2,
      para3,
      para4,
      companies: companyConnection,
      blogContents: {
        create: blogContentData
      }
    },
    include: {
      companies: true,
      companySections: true,
      blogContents: { orderBy: { order: "asc" } }
    }
  });

  res
    .status(201)
    .json(new ApiResponse(201, blog, "Blog created successfully"));
});

/* ===========================================================
   GET ALL BLOGS
   =========================================================== */
const getAllBlogs = asyncHandler(async (req, res) => {
  const blogs = await prisma.blog.findMany({
    include: {
      companies: true,
      companySections: true,
      blogContents: { orderBy: { order: "asc" } }
    },
    orderBy: { created_at: "desc" }
  });

  res
    .status(200)
    .json(new ApiResponse(200, blogs, "Blogs retrieved successfully"));
});

/* ===========================================================
   GET BLOG BY ID OR SLUG
   =========================================================== */

const getBlogById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const blog = await prisma.blog.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      companies: true,
      companySections: { orderBy: { order: "asc" } },
      blogContents: { orderBy: { order: "asc" } }
    }
  });

  if (!blog) throw new ApiError(404, "Blog not found");

  res
    .status(200)
    .json(new ApiResponse(200, blog, "Blog retrieved successfully"));
});

/* ===========================================================
   UPDATE BLOG WITH NEW FIELDS
   =========================================================== */

const updateBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    bannerTitle,
    bannerDescription, // ⭐ NEW
    slug,
    para1,
    para2,
    para3,
    para4,
    companyIds,
    blogContents
  } = req.body;

  const blog = await prisma.blog.findUnique({
    where: { id },
    include: { blogContents: true }
  });
  if (!blog) throw new ApiError(404, "Blog not found");

  // Banner update
  let bannerImageUrl = blog.bannerImageUrl;
  let bannerPublicId = blog.bannerPublicId;

  if (req.files?.bannerImage) {
    if (blog.bannerPublicId)
      await deleteOnCloudinary(blog.bannerPublicId);

    const uploadedImage = await uploadOnCloudinary(
      req.files.bannerImage[0].path,
      "blogs/banner"
    );

    bannerImageUrl = uploadedImage.secure_url;
    bannerPublicId = uploadedImage.public_id;
  } else if (!req.body.existingBannerImageUrl && blog.bannerImageUrl) {
    if (blog.bannerPublicId)
      await deleteOnCloudinary(blog.bannerPublicId);
    bannerImageUrl = null;
    bannerPublicId = null;
  }

  // Parse blog contents
  let parsedBlogContents = [];
  try {
    parsedBlogContents =
      typeof blogContents === "string"
        ? JSON.parse(blogContents)
        : blogContents || [];
  } catch {
    throw new ApiError(400, "Invalid blog contents format");
  }

  // Delete old contents
  await prisma.blogContent.deleteMany({ where: { blogId: id } });

  // Build new blogContents
  const blogContentData = await Promise.all(
    parsedBlogContents.map(async (content, index) => {
      let imageUrl = null;
      let publicId = null;

      const contentImageFile =
        req.files[`blogContents[${index}][image]`]?.[0];

      if (contentImageFile) {
        const uploadedImage = await uploadOnCloudinary(
          contentImageFile.path,
          "blogs/content"
        );
        imageUrl = uploadedImage.secure_url;
        publicId = uploadedImage.public_id;
      } else if (content.existingImageUrl) {
        imageUrl = content.existingImageUrl;
      }

      return {
        title: content.title,
        author: content.author,
        content: content.content,
        imageUrl,
        publicId,
        metaTitle: content.metaTitle,
        metaDescription: content.metaDescription,
        startDate: content.startDate ? new Date(content.startDate) : null,
        endDate: content.endDate ? new Date(content.endDate) : null,
        topServices: content.topServices || [],
        testimonial: content.testimonial || null,
        websiteLink: content.websiteLink || null,   // ⭐ NEW FIELD
        order: index
      };
    })
  );

  // Company update
  let companyConnection = {};
  if (companyIds) {
    const arr = Array.isArray(companyIds)
      ? companyIds
      : companyIds.split(",");
    companyConnection = { set: arr.map((id) => ({ id: id.trim() })) };
  }

  // Update final
  const updated = await prisma.blog.update({
    where: { id },
    data: {
      bannerTitle: bannerTitle || blog.bannerTitle,
      bannerDescription:
        bannerDescription || blog.bannerDescription,
      bannerImageUrl,
      bannerPublicId,
      slug: slug ? slugify(slug) : blog.slug,
      para1,
      para2,
      para3,
      para4,
      companies: companyConnection,
      blogContents: { create: blogContentData }
    },
    include: {
      companies: true,
      companySections: true,
      blogContents: { orderBy: { order: "asc" } }
    }
  });

  res
    .status(200)
    .json(new ApiResponse(200, updated, "Blog updated successfully"));
});

/* ===========================================================
   DELETE BLOG
   =========================================================== */

const deleteBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const blog = await prisma.blog.findUnique({
    where: { id },
    include: { blogContents: true }
  });
  if (!blog) throw new ApiError(404, "Blog not found");

  if (blog.bannerPublicId)
    await deleteOnCloudinary(blog.bannerPublicId);

  for (const content of blog.blogContents) {
    if (content.publicId) await deleteOnCloudinary(content.publicId);
  }

  await prisma.blog.delete({ where: { id } });

  res
    .status(200)
    .json(new ApiResponse(200, null, "Blog deleted successfully"));
});

/* ===========================================================
   COMPANY SECTION CONTROLLERS (NO CHANGE)
   =========================================================== */

const addCompanySection = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, rating } = req.body;

  if (!title) throw new ApiError(400, "Title is required");

  const blog = await prisma.blog.findUnique({ where: { id } });
  if (!blog) throw new ApiError(404, "Blog not found");

  const maxOrder = await prisma.companySection.aggregate({
    where: { blogId: id },
    _max: { order: true }
  });

  const nextOrder = (maxOrder._max.order || 0) + 10;

  const section = await prisma.companySection.create({
    data: {
      title,
      description,
      rating: rating ? Number(rating) : 0,
      blogId: id,
      order: nextOrder
    }
  });

  res
    .status(201)
    .json(new ApiResponse(201, section, "Company section added"));
});

const getCompanySectionsForBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const sections = await prisma.companySection.findMany({
    where: { blogId: id },
    orderBy: { order: "asc" }
  });

  res
    .status(200)
    .json(new ApiResponse(200, sections, "Company sections retrieved"));
});

const updateCompanySectionInBlog = asyncHandler(async (req, res) => {
  const { sectionId } = req.params;
  const { title, description, rating } = req.body;

  const section = await prisma.companySection.findUnique({
    where: { id: sectionId }
  });
  if (!section) throw new ApiError(404, "Section not found");

  const updated = await prisma.companySection.update({
    where: { id: sectionId },
    data: {
      title: title ?? section.title,
      description: description ?? section.description,
      rating: rating ?? section.rating
    }
  });

  res
    .status(200)
    .json(new ApiResponse(200, updated, "Company section updated"));
});

const deleteCompanySectionInBlog = asyncHandler(async (req, res) => {
  const { sectionId } = req.params;

  const section = await prisma.companySection.findUnique({
    where: { id: sectionId }
  });
  if (!section) throw new ApiError(404, "Section not found");

  await prisma.companySection.delete({ where: { id: sectionId } });

  res
    .status(200)
    .json(new ApiResponse(200, null, "Company section deleted"));
});

const moveCompanySection = asyncHandler(async (req, res) => {
  const { sectionId } = req.params;
  const { direction } = req.body;

  const section = await prisma.companySection.findUnique({
    where: { id: sectionId }
  });
  if (!section) throw new ApiError(404, "Section not found");

  const siblings = await prisma.companySection.findMany({
    where: { blogId: section.blogId },
    orderBy: { order: "asc" }
  });

  const index = siblings.findIndex((s) => s.id === sectionId);
  if (index === -1) throw new ApiError(404, "Invalid section position");

  let targetIndex = index;
  if (direction === "up" && index > 0) targetIndex = index - 1;
  else if (direction === "down" && index < siblings.length - 1)
    targetIndex = index + 1;
  else
    return res
      .status(200)
      .json(new ApiResponse(200, section, "No move possible"));

  const targetSection = siblings[targetIndex];
  const currentOrder = section.order;
  const targetOrder = targetSection.order;

  await prisma.$transaction([
    prisma.companySection.update({
      where: { id: section.id },
      data: { order: targetOrder }
    }),
    prisma.companySection.update({
      where: { id: targetSection.id },
      data: { order: currentOrder }
    })
  ]);

  const reordered = await prisma.companySection.findMany({
    where: { blogId: section.blogId },
    orderBy: { order: "asc" }
  });

  await Promise.all(
    reordered.map((sec, idx) =>
      prisma.companySection.update({
        where: { id: sec.id },
        data: { order: idx + 1 }
      })
    )
  );

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        "Section moved and order updated successfully"
      )
    );
});

const reorderCompanySections = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { sections } = req.body;

  if (!Array.isArray(sections)) {
    throw new ApiError(400, "Invalid format — expected array of {id, order}");
  }

  const blog = await prisma.blog.findUnique({ where: { id } });
  if (!blog) throw new ApiError(404, "Blog not found");

  await Promise.all(
    sections.map((s, idx) =>
      prisma.companySection.update({
        where: { id: s.id },
        data: { order: s.order ?? idx + 1 }
      })
    )
  );

  res
    .status(200)
    .json(
      new ApiResponse(200, null, "Company section order updated successfully")
    );
});

export {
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
  reorderCompanySections
};
