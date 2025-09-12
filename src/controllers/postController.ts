import type { Request, Response } from "express";
import { Router } from "express";
import { loginUser } from "./postTasks/loginUser.js";
import { registerUser } from "./postTasks/registerUser.js";
import { uploadDocument } from "./postTasks/uploadDocument.js";
import { queryDocument } from "./postTasks/queryDocument.js";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

let app = Router();

app.post("/login", loginUser);
app.post("/register", registerUser);
app.post("/upload", upload.single('doc_file'), uploadDocument);
app.post("/query", queryDocument);

export default app;
