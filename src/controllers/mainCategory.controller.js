import { PrismaClient } from "@prisma/client";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary, deleteOnCloudinary } from "../utils/cloudinary.js";

const prisma = new PrismaClient();

const createMainCategory = asyncHandler(async (req, res) => {
  const { name, description, masterCategoryId } = req.body;
  if (!name || !masterCategoryId)
    throw new ApiError(400, "Name and MasterCategoryId are required");

  const master = await prisma.masterCategory.findUnique({ where: { id: masterCategoryId } });
  if (!master) throw new ApiError(404, "MasterCategory not found");

  let image = null, publicId = null;
  if (req.file) {
    const upload = await uploadOnCloudinary(req.file.path, "MainCategory");
    image = upload.url;
    publicId = upload.public_id;
  }

  const data = await prisma.mainCategory.create({
    data: { name, description, masterCategoryId, image, publicId },
    include: { masterCategory: true },
  });

  res.status(201).json(new ApiResponse(201, data, "Main category created"));
});

const getAllMainCategories = asyncHandler(async (req, res) => {
  const data = await prisma.mainCategory.findMany({
    include: { masterCategory: true, subCategories: true },
  });
  res.status(200).json(new ApiResponse(200, data, "Fetched all main categories"));
});

const getMainCategoryById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await prisma.mainCategory.findUnique({
    where: { id },
    include: { masterCategory: true, subCategories: true },
  });
  if (!data) throw new ApiError(404, "Main category not found");
  res.status(200).json(new ApiResponse(200, data, "Fetched successfully"));
});

const updateMainCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, masterCategoryId } = req.body;

  const existing = await prisma.mainCategory.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, "Main category not found");

  let image = existing.image, publicId = existing.publicId;
  if (req.file) {
    if (publicId) await deleteOnCloudinary(publicId);
    const upload = await uploadOnCloudinary(req.file.path, "MainCategory");
    image = upload.url;
    publicId = upload.public_id;
  }

  const updated = await prisma.mainCategory.update({
    where: { id },
    data: { name, description, masterCategoryId, image, publicId },
  });

  res.status(200).json(new ApiResponse(200, updated, "Updated successfully"));
});

const deleteMainCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.mainCategory.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, "Main category not found");

  if (existing.publicId) await deleteOnCloudinary(existing.publicId);
  await prisma.mainCategory.delete({ where: { id } });

  res.status(200).json(new ApiResponse(200, null, "Deleted successfully"));
});
 
export {
  createMainCategory,
  getAllMainCategories,
  getMainCategoryById,
  updateMainCategory,
  deleteMainCategory
};