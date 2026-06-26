import express from "express";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middleware/errorHandler";
import { requestLogger } from "./middleware/requestLogger";
import routes from "./routes/";

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(express.json());
app.use(cookieParser());
app.use(requestLogger());

//Routes
app.use("/api", routes);
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

//404 Not Found
app.get("*", (_req, res) => {
  res.status(404).json({ error: "Not Found" });
});

app.use(errorHandler);
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
