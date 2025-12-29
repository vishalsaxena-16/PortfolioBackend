import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import morgan from "morgan";

dotenv.config();

const app = express();
app.use(morgan("dev"));
app.use(
  cors({
    origin: [
      process.env.CORS_ORIGIN_2,
      process.env.CORS_ORIGIN_ADMIN_2,
      process.env.CORS_ORIGIN,
      process.env.CORS_ORIGIN_ADMIN,
      process.env.ORIGIN_URL,
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(express.static("public"));

app.use(cookieParser());

//routes import

import userRouter from "./routes/user.routes.js";
import blogRouter from "./routes/blog.routes.js";
import categoryRouter from "./routes/category.routes.js";
import productRouter from "./routes/product.route.js";
import contactRouter from "./routes/contact.routes.js";
import companyRouter from "./routes/company.routes.js";

// ✅ New Prisma-based Category Routes
import masterCategoryRouter from "./routes/masterCategory.routes.js";
import mainCategoryRouter from "./routes/mainCategory.routes.js";
import subCategoryRouter from "./routes/subCategory.routes.js";

//routes declaration

app.use("/api/v1/users", userRouter);
app.use("/api/v1/blogs", blogRouter);
app.use("/api/v1/category", categoryRouter);
app.use("/api/v1/products", productRouter);
app.use("/api/v1/contacts", contactRouter);
app.use("/api/v1/companies", companyRouter);

// ✅ Newly Added Routes for Dynamic Navbar
app.use("/api/v1/master-categories", masterCategoryRouter);
app.use("/api/v1/main-categories", mainCategoryRouter);
app.use("/api/v1/sub-categories", subCategoryRouter);

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
