import { PrismaClient } from "@prisma/client";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary, deleteOnCloudinary } from "../utils/cloudinary.js";

const prisma = new PrismaClient();

 
const createSubCategory = asyncHandler(async (req, res) => {
  const { name, description, mainCategoryId } = req.body;
  if (!name || !mainCategoryId)
    throw new ApiError(400, "Name and MainCategoryId are required");

  const main = await prisma.mainCategory.findUnique({ where: { id: mainCategoryId } });
  if (!main) throw new ApiError(404, "MainCategory not found");

  let image = null, publicId = null;
  if (req.file) {
    const upload = await uploadOnCloudinary(req.file.path, "SubCategory");
    image = upload.url;
    publicId = upload.public_id;
  }

  const data = await prisma.subCategory.create({
    data: { name, description, mainCategoryId, image, publicId },
    include: { mainCategory: true },
  });

  res.status(201).json(new ApiResponse(201, data, "SubCategory created"));
});

const getAllSubCategories = asyncHandler(async (req, res) => {
  const data = await prisma.subCategory.findMany({
    include: { mainCategory: { include: { masterCategory: true } } },
  });
  res.status(200).json(new ApiResponse(200, data, "Fetched all subcategories"));
});

const getSubCategoryById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await prisma.subCategory.findUnique({
    where: { id },
    include: { mainCategory: { include: { masterCategory: true } } },
  });
  if (!data) throw new ApiError(404, "SubCategory not found");
  res.status(200).json(new ApiResponse(200, data, "Fetched successfully"));
});

const updateSubCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, mainCategoryId } = req.body;

  const existing = await prisma.subCategory.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, "SubCategory not found");

  let image = existing.image, publicId = existing.publicId;
  if (req.file) {
    if (publicId) await deleteOnCloudinary(publicId);
    const upload = await uploadOnCloudinary(req.file.path, "SubCategory");
    image = upload.url;
    publicId = upload.public_id;
  }

  const updated = await prisma.subCategory.update({
    where: { id },
    data: { name, description, mainCategoryId, image, publicId },
  });

  res.status(200).json(new ApiResponse(200, updated, "Updated successfully"));
});

const deleteSubCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.subCategory.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, "SubCategory not found");

  if (existing.publicId) await deleteOnCloudinary(existing.publicId);
  await prisma.subCategory.delete({ where: { id } });

  res.status(200).json(new ApiResponse(200, null, "Deleted successfully"));
});

export {
  createSubCategory,
  getAllSubCategories,
  getSubCategoryById,
  updateSubCategory,
  deleteSubCategory
};