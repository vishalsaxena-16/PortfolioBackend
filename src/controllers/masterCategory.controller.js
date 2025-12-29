import { PrismaClient } from "@prisma/client";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary, deleteOnCloudinary } from "../utils/cloudinary.js";

const prisma = new PrismaClient();


const createMasterCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (!name) throw new ApiError(400, "Name is required");

  let image = null, publicId = null;
  if (req.file) {
    const upload = await uploadOnCloudinary(req.file.path, "MasterCategory");
    image = upload.url;
    publicId = upload.public_id;
  }

  const masterCategory = await prisma.masterCategory.create({
    data: { name, description, image, publicId },
  });

  res.status(201).json(new ApiResponse(201, masterCategory, "Master category created"));
});

const getAllMasterCategories = asyncHandler(async (req, res) => {
  const data = await prisma.masterCategory.findMany({
    include: {
      mainCategories: {
        include: {
          subCategories: true
        }
      }
    },
  });
  res.status(200).json(new ApiResponse(200, data, "Fetched all master categories"));
});

const getMasterCategoryById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = await prisma.masterCategory.findUnique({
    where: { id },
    include: { mainCategories: true },
  });
  if (!data) throw new ApiError(404, "Master category not found");
  res.status(200).json(new ApiResponse(200, data, "Fetched successfully"));
});

const updateMasterCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  const existing = await prisma.masterCategory.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, "Master category not found");

  let image = existing.image, publicId = existing.publicId;
  if (req.file) {
    if (publicId) await deleteOnCloudinary(publicId);
    const upload = await uploadOnCloudinary(req.file.path, "MasterCategory");
    image = upload.url;
    publicId = upload.public_id;
  }

  const updated = await prisma.masterCategory.update({
    where: { id },
    data: { name, description, image, publicId },
  });

  res.status(200).json(new ApiResponse(200, updated, "Updated successfully"));
});

const deleteMasterCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.masterCategory.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, "Master category not found");

  if (existing.publicId) await deleteOnCloudinary(existing.publicId);
  await prisma.masterCategory.delete({ where: { id } });

  res.status(200).json(new ApiResponse(200, null, "Deleted successfully"));
});

export {
  createMasterCategory,
  getAllMasterCategories,
  getMasterCategoryById,
  updateMasterCategory,
  deleteMasterCategory
};
