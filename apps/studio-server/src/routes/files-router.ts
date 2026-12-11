import { Router } from "express";
import { getFile, saveFile } from "@/controllers/files-controller.js";

const filesRouter = Router();

filesRouter.get("/", getFile);
filesRouter.put("/", saveFile);

export default filesRouter;
