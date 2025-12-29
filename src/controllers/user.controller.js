import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if ([name, email, password].some((field) => field?.trim() === "")) {
    throw new ApiError(400, "All fields are required");
  }

    console.log("Received data:", { name, email, password, role });
  const existedUser = await prisma.user.findFirst({
    where: {
      email,
    },
  });

  if (existedUser) {
    throw new ApiError(409, "User with email already exist");
  }

  // Hash the password before storing it
  const hashedPassword = await bcrypt.hash(password, 10); // 10 is the salt rounds

  const user = await prisma.user.create({
    data: {
      name,
      email,

      password: hashedPassword,
      role,
    },
    select: {
      id: true,
      name: true,
      email: true,

      created_at: true,

      role: true,
    },
  });

  return res
    .status(201)
    .json(new ApiResponse(200, user, "User Registered Succesfully"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email) {
    throw new ApiError(400, "Email  is required");
  }

  if (!password) {
    throw new ApiError(400, "Password is required");
  }

  //  Find user by email or phone
  const user = await prisma.user.findFirst({
    where: {
      email,
    },
  });

  if (!user) {
    throw new ApiError(404, "User does not exist");
  }

  //  Compare hashed password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Incorrect Password");
  }

  //  Generate JWT token
  const accessToken = jwt.sign(
    { id: user.id }, // Use Prisma `id`
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
  );

  //  Remove password before sending response
  const { password: _, ...loggedInUser } = user;

  //  Cookie options
  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser },
        "User logged in successfully"
      )
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  // Clear the access token cookie
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: true,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, null, "User logged out successfully"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "current user fetched successfully"));
});

const getUsers = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      role: true,
      created_at: true,
    },
  });

  res
    .status(200)
    .json(new ApiResponse(200, users, "Users retrieved successfully"));
});

const getUserById = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  console.log(userId);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      role: true,
      created_at: true,
    },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  res
    .status(200)
    .json(new ApiResponse(200, user, "User retrieved successfully"));
});

const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  await prisma.user.delete({ where: { id: userId } });

  res.status(200).json(new ApiResponse(200, null, "User deleted successfully"));
});

const formData = asyncHandler(async (req, res) => {
  const { email, whatsapp, briefInfo } = req.body;

  if (email.trim() === "") {
    throw new ApiError(400, "Email is required");
  }

  const user = await prisma.signUpData.create({
    data: {
      email,
      whatsapp,
      briefInfo,
    },
  });

  if (!user) {
    throw new ApiError(400, "Failed to create user data");
  }

  return res.status(201).json(new ApiResponse(200, user, "User data created"));
});

const getFormData = asyncHandler(async (req, res) => {
  const formData = await prisma.signUpData.findMany({
    select: {
      id: true,
      email: true,
      whatsapp: true,
      briefInfo: true,
      created_at: true,
    },
  });

  if (!formData) {
    throw new ApiError(404, "No form data found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, formData, "Form data fetched successfully"));
});

export {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getUsers,
  getUserById,
  deleteUser,
  formData,
  getFormData,
};
