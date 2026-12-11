import cors from "cors";
import express from "express";
import filesRouter from "@/routes/files-router.js";

const app = express();

app.use(cors());
// ACT: image nodes still embed uploads as data URLs, so canvas bodies can be large; lower this once media is stored as files.
app.use(express.json({ limit: "50mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/files", filesRouter);

export default app;
