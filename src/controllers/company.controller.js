import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteOnCloudinary, uploadOnCloudinary } from "../utils/cloudinary.js";

// Create Company
export const createCompany = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    website,
    email,
    phone,
    address,
    city,
    state,
    country,
    industry,
    foundedYear,
    employees
  } = req.body;

  if (!name || !description) {
    throw new ApiError(400, "Name and description are required");
  }

  let logoUrl = null;
  let logoPublicId = null;

  if (req.file) {
    const uploadedLogo = await uploadOnCloudinary(req.file.path, "company-logos");
    if (!uploadedLogo) {
      throw new ApiError(500, "Logo upload failed");
    }
    logoUrl = uploadedLogo.secure_url;
    logoPublicId = uploadedLogo.public_id;
  }

  const company = await prisma.company.create({
    data: {
      name,
      description,
      website: website || null,
      email: email || null,
      phone: phone || null,
      address: address || null,
      city: city || null,
      state: state || null,
      country: country || null,
      industry: industry || null,
      foundedYear: foundedYear ? parseInt(foundedYear) : null,
      employees: employees || null,
      logoUrl,
      logoPublicId
    }
  });

  res.status(201).json(new ApiResponse(201, company, "Company created successfully"));
});

// Get All Companies
export const getAllCompanies = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const searchQuery = req.query.search || "";
  const industryFilter = req.query.industry || "";
  const includeBlogs = req.query.includeBlogs === "true";

  const skip = (page - 1) * limit;
  const take = limit;

  const whereCondition = {};
  
  if (searchQuery) {
    whereCondition.OR = [
      { name: { contains: searchQuery, mode: 'insensitive' } },
      { description: { contains: searchQuery, mode: 'insensitive' } },
      { industry: { contains: searchQuery, mode: 'insensitive' } }
    ];
  }

  if (industryFilter) {
    whereCondition.industry = { 
      contains: industryFilter, 
      mode: 'insensitive' 
    };
  }

  const includeRelations = {};
  if (includeBlogs) {
    includeRelations.blogs = {
      select: {
        id: true,
        title: true,
        slug: true,
        imageUrl: true,
        created_at: true
      }
    };
  }

  const companies = await prisma.company.findMany({
    skip,
    take,
    where: whereCondition,
    include: includeRelations,
    orderBy: {
      created_at: 'desc'
    }
  });

  const totalCompanies = await prisma.company.count({
    where: whereCondition
  });

  const totalPages = Math.ceil(totalCompanies / limit);

  res.status(200).json({
    status: 200,
    data: companies,
    message: "Companies retrieved successfully",
    pagination: {
      currentPage: page,
      totalPages: totalPages,
      totalItems: totalCompanies,
      itemsPerPage: limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    },
  });
});

// Get Company by ID
export const getCompanyById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const includeBlogs = req.query.includeBlogs === "true";

  const includeRelations = {};
  if (includeBlogs) {
    includeRelations.blogs = {
      select: {
        id: true,
        title: true,
        slug: true,
        imageUrl: true,
        excerpt: true,
        author: true,
        created_at: true
      }
    };
  }

  const company = await prisma.company.findUnique({
    where: { id },
    include: includeRelations
  });

  if (!company) {
    throw new ApiError(404, "Company not found");
  }

  res.status(200).json(new ApiResponse(200, company, "Company retrieved successfully"));
});

// Update Company
export const updateCompany = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    name,
    description,
    website,
    email,
    phone,
    address,
    city,
    state,
    country,
    industry,
    foundedYear,
    employees
  } = req.body;

  const company = await prisma.company.findUnique({
    where: { id }
  });

  if (!company) {
    throw new ApiError(404, "Company not found");
  }

  let logoUrl = company.logoUrl;
  let logoPublicId = company.logoPublicId;

  if (req.file) {
    if (company.logoPublicId) {
      await deleteOnCloudinary(company.logoPublicId);
    }
    
    const uploadedLogo = await uploadOnCloudinary(req.file.path, "company-logos");
    if (!uploadedLogo) {
      throw new ApiError(500, "Logo upload failed");
    }
    logoUrl = uploadedLogo.secure_url;
    logoPublicId = uploadedLogo.public_id;
  }

  const updatedCompany = await prisma.company.update({
    where: { id },
    data: {
      name: name || company.name,
      description: description || company.description,
      website: website !== undefined ? website : company.website,
      email: email !== undefined ? email : company.email,
      phone: phone !== undefined ? phone : company.phone,
      address: address !== undefined ? address : company.address,
      city: city !== undefined ? city : company.city,
      state: state !== undefined ? state : company.state,
      country: country !== undefined ? country : company.country,
      industry: industry !== undefined ? industry : company.industry,
      foundedYear: foundedYear ? parseInt(foundedYear) : company.foundedYear,
      employees: employees !== undefined ? employees : company.employees,
      logoUrl,
      logoPublicId
    }
  });

  res.status(200).json(new ApiResponse(200, updatedCompany, "Company updated successfully"));
});

// Delete Company
export const deleteCompany = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const company = await prisma.company.findUnique({
    where: { id }
  });

  if (!company) {
    throw new ApiError(404, "Company not found");
  }

  if (company.logoPublicId) {
    await deleteOnCloudinary(company.logoPublicId);
  }

  await prisma.company.delete({
    where: { id }
  });

  res.status(200).json(new ApiResponse(200, null, "Company deleted successfully"));
});

// Get Company Statistics
export const getCompanyStats = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      blogs: {
        select: {
          id: true,
          title: true,
          created_at: true
        }
      }
    }
  });

  if (!company) {
    throw new ApiError(404, "Company not found");
  }

  const stats = {
    totalBlogs: company.blogs.length,
    companyDetails: {
      name: company.name,
      industry: company.industry,
      foundedYear: company.foundedYear,
      employees: company.employees
    },
    recentBlogs: company.blogs.slice(0, 5).map(blog => ({
      id: blog.id,
      title: blog.title,
      created_at: blog.created_at
    }))
  };

  res.status(200).json(new ApiResponse(200, stats, "Company stats retrieved successfully"));
});

// Add Blog to Company
export const addBlogToCompany = asyncHandler(async (req, res) => {
  const { companyId, blogId } = req.body;

  if (!companyId || !blogId) {
    throw new ApiError(400, "Company ID and Blog ID are required");
  }

  // Check if both company and blog exist
  const company = await prisma.company.findUnique({
    where: { id: companyId }
  });

  const blog = await prisma.blog.findUnique({
    where: { id: blogId }
  });

  if (!company) {
    throw new ApiError(404, "Company not found");
  }

  if (!blog) {
    throw new ApiError(404, "Blog not found");
  }

  // Connect blog to company
  const updatedCompany = await prisma.company.update({
    where: { id: companyId },
    data: {
      blogs: {
        connect: { id: blogId }
      }
    },
    include: {
      blogs: {
        select: {
          id: true,
          title: true,
          slug: true,
          created_at: true
        }
      }
    }
  });

  res.status(200).json(new ApiResponse(200, updatedCompany, "Blog added to company successfully"));
});

// Remove Blog from Company
export const removeBlogFromCompany = asyncHandler(async (req, res) => {
  const { companyId, blogId } = req.body;

  if (!companyId || !blogId) {
    throw new ApiError(400, "Company ID and Blog ID are required");
  }

  // Disconnect blog from company
  const updatedCompany = await prisma.company.update({
    where: { id: companyId },
    data: {
      blogs: {
        disconnect: { id: blogId }
      }
    },
    include: {
      blogs: {
        select: {
          id: true,
          title: true,
          slug: true,
          created_at: true
        }
      }
    }
  });

  res.status(200).json(new ApiResponse(200, updatedCompany, "Blog removed from company successfully"));
});

// Get Companies by Industry
export const getCompaniesByIndustry = asyncHandler(async (req, res) => {
  const { industry } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const includeBlogs = req.query.includeBlogs === "true";

  const skip = (page - 1) * limit;
  const take = limit;

  // Include relations
  const includeRelations = {};
  if (includeBlogs) {
    includeRelations.blogs = {
      select: {
        id: true,
        title: true,
        slug: true,
        created_at: true
      }
    };
  }

  const companies = await prisma.company.findMany({
    skip,
    take,
    where: {
      industry: {
        contains: industry,
        mode: 'insensitive'
      }
    },
    include: includeRelations,
    orderBy: {
      name: 'asc'
    }
  });

  const totalCompanies = await prisma.company.count({
    where: {
      industry: {
        contains: industry,
        mode: 'insensitive'
      }
    }
  });

  const totalPages = Math.ceil(totalCompanies / limit);

  res.status(200).json({
    status: 200,
    data: companies,
    message: `Companies in ${industry} industry retrieved successfully`,
    pagination: {
      currentPage: page,
      totalPages: totalPages,
      totalItems: totalCompanies,
      itemsPerPage: limit,
    },
  });
});

// Get Company by Name
export const getCompanyByName = asyncHandler(async (req, res) => {
  const { name } = req.params;
  const includeBlogs = req.query.includeBlogs === "true";

  // Include relations
  const includeRelations = {};
  if (includeBlogs) {
    includeRelations.blogs = {
      select: {
        id: true,
        title: true,
        slug: true,
        created_at: true
      }
    };
  }

  const company = await prisma.company.findFirst({
    where: {
      name: {
        contains: name,
        mode: 'insensitive'
      }
    },
    include: includeRelations
  });

  if (!company) {
    throw new ApiError(404, "Company not found");
  }

  res.status(200).json(new ApiResponse(200, company, "Company retrieved successfully"));
});

// Get All Industries
export const getAllIndustries = asyncHandler(async (req, res) => {
  const companies = await prisma.company.findMany({
    select: {
      industry: true
    },
    where: {
      industry: {
        not: null
      }
    },
    distinct: ['industry']
  });

  const industries = companies
    .map(company => company.industry)
    .filter(industry => industry && industry.trim() !== '')
    .sort();

  res.status(200).json(new ApiResponse(200, industries, "Industries retrieved successfully"));
});

// Get Companies with Blog Count
export const getCompaniesWithBlogCount = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const skip = (page - 1) * limit;
  const take = limit;

  const companies = await prisma.company.findMany({
    skip,
    take,
    include: {
      _count: {
        select: {
          blogs: true
        }
      }
    },
    orderBy: {
      created_at: 'desc'
    }
  });

  const totalCompanies = await prisma.company.count();

  const totalPages = Math.ceil(totalCompanies / limit);

  // Format response to include blog count
  const companiesWithCount = companies.map(company => ({
    ...company,
    blogCount: company._count.blogs
  }));

  res.status(200).json({
    status: 200,
    data: companiesWithCount,
    message: "Companies with blog count retrieved successfully",
    pagination: {
      currentPage: page,
      totalPages: totalPages,
      totalItems: totalCompanies,
      itemsPerPage: limit,
    },
  });
});

// Search Companies
export const searchCompanies = asyncHandler(async (req, res) => {
  const { query } = req.query;
  const limit = parseInt(req.query.limit) || 10;

  if (!query) {
    throw new ApiError(400, "Search query is required");
  }

  const companies = await prisma.company.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { industry: { contains: query, mode: 'insensitive' } },
        { city: { contains: query, mode: 'insensitive' } },
        { country: { contains: query, mode: 'insensitive' } }
      ]
    },
    take: limit,
    select: {
      id: true,
      name: true,
      industry: true,
      logoUrl: true,
      city: true,
      country: true
    },
    orderBy: {
      name: 'asc'
    }
  });

  res.status(200).json(new ApiResponse(200, companies, "Companies search completed successfully"));
});

// Get Recent Companies
export const getRecentCompanies = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 5;

  const companies = await prisma.company.findMany({
    take: limit,
    orderBy: {
      created_at: 'desc'
    },
    select: {
      id: true,
      name: true,
      industry: true,
      logoUrl: true,
      created_at: true
    }
  });

  res.status(200).json(new ApiResponse(200, companies, "Recent companies retrieved successfully"));
});

// Export all functions
export default {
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
  getAllIndustries
};