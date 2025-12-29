import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if ((!name || !email || !phone || !message, !subject)) {
    throw new ApiError(400, "All fields are required");
  }

  const contact = await prisma.contact.create({
    data: { name, email, phone, message, subject },
  });

  res
    .status(201)
    .json(new ApiResponse(201, contact, "Contact form submitted successfully"));
});

const getAllContacts = asyncHandler(async (req, res) => {
  const contacts = await prisma.contact.findMany();

  res
    .status(200)
    .json(
      new ApiResponse(200, contacts, "All contacts retrieved successfully")
    );
});

const getContactById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const contact = await prisma.contact.findUnique({
    where: { id },
  });

  if (!contact) {
    throw new ApiError(404, "Contact not found");
  }

  res
    .status(200)
    .json(new ApiResponse(200, contact, "Contact retrieved successfully"));
});

const deleteContact = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const contact = await prisma.contact.findUnique({
    where: { id },
  });

  if (!contact) {
    throw new ApiError(404, "Contact not found");
  }

  await prisma.contact.delete({
    where: { id },
  });

  res
    .status(200)
    .json(new ApiResponse(200, null, "Contact deleted successfully"));
});

export { createContact, getAllContacts, getContactById, deleteContact };
