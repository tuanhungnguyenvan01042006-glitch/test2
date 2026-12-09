import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import { UPLOAD_ROOT } from "./middleware/upload.js";

export const app = express();

app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(express.json());
app.use(morgan("dev"));

// Uploaded images are served as static files: http://localhost:4000/uploads/...
app.use("/uploads", express.static(UPLOAD_ROOT));

app.use("/api", routes);
app.use(notFoundHandler);
app.use(errorHandler);
