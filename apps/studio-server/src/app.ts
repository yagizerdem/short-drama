import cors from "cors";
import express from "express";
import filesRouter from "@/routes/files-router.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/files", filesRouter);

export default app;
