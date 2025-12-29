import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const createDrone = asyncHandler(async (req, res) => {
  const { name, description, categoryId, type, colors, features, websiteUrl } =
    req.body;

  if (!name || !description || !categoryId || !type || !colors || !features) {
    throw new ApiError(400, "All fields are required");
  }

  let urls = [];

  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const result = await uploadOnCloudinary(file.path);
      urls.push(result.secure_url);
    }
  }

  const drone = await prisma.drone.create({
    data: {
      name,
      description,
      categoryId,
      type,
      colors,
      features: JSON.parse(features),
      url: urls,
      websiteUrl,
    },
  });

  res
    .status(201)
    .json(new ApiResponse(201, drone, "Drone created successfully"));
});
const getAllDrones = asyncHandler(async (req, res) => {
  const drones = await prisma.drone.findMany();

  res
    .status(200)
    .json(new ApiResponse(200, drones, "Drones retrieved successfully"));
});

const getDroneById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const drone = await prisma.drone.findUnique({
    where: { id },
  });

  if (!drone) {
    throw new ApiError(404, "Drone not found");
  }

  res
    .status(200)
    .json(new ApiResponse(200, drone, "Drone retrieved successfully"));
});

const updateDrone = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, categoryId, type, colors, features } = req.body;

  const existingDrone = await prisma.drone.findUnique({
    where: { id },
  });

  if (!existingDrone) {
    throw new ApiError(404, "Drone not found");
  }

  let urls = existingDrone.url;

  if (req.files && req.files.length > 0) {
    urls = [];
    for (const file of req.files) {
      const result = await uploadOnCloudinary(file.path);
      urls.push(result.secure_url);
    }
  }

  const updatedDrone = await prisma.drone.update({
    where: { id },
    data: {
      name: name || existingDrone.name,
      description: description || existingDrone.description,
      categoryId: categoryId || existingDrone.categoryId,
      type: type || existingDrone.type,
      colors: colors || existingDrone.colors,
      features: features ? JSON.parse(features) : existingDrone.features,
      urls,
    },
  });

  res
    .status(200)
    .json(new ApiResponse(200, updatedDrone, "Drone updated successfully"));
});

const deleteDrone = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const drone = await prisma.drone.findUnique({
    where: { id },
  });

  if (!drone) {
    throw new ApiError(404, "Drone not found");
  }

  await prisma.drone.delete({
    where: { id },
  });

  res
    .status(200)
    .json(new ApiResponse(200, null, "Drone deleted successfully"));
});

const getDronesByCategory = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;

  const drones = await prisma.drone.findMany({
    where: { categoryId },
  });

  res
    .status(200)
    .json(new ApiResponse(200, drones, "Drones retrieved successfully"));
});

export {
  createDrone,
  getAllDrones,
  getDroneById,
  updateDrone,
  deleteDrone,
  getDronesByCategory,
};
