import axios from "axios";
import { DocUrl, UserEmail } from "../../types/zod_schemas.js";
import { getUserID } from "../postController.utils.js";
import prisma from "../../utils/prisma_client.js";
import { URL } from "url";
import FormData from "form-data";
async function uploadDocument(req, res) {
    const { user_email, doc_url } = req.body;
    const doc_file = req.file;
    try {
        const userId = await getUserID(user_email);
        if (!userId) {
            return res.status(404).json({
                success: false,
                error: "User not found",
            });
        }
        const form = new FormData();
        form.append("user_id", userId);
        let originalFilename;
        if (doc_file) {
            originalFilename = doc_file.originalname;
            form.append("doc_file", doc_file.buffer, {
                filename: doc_file.originalname,
                contentType: doc_file.mimetype,
            });
        }
        else if (doc_url) {
            originalFilename = new URL(doc_url).pathname.split("/").pop() || "unknown_document";
            form.append("doc_url", doc_url);
        }
        else {
            return res.status(400).json({
                success: false,
                error: "Either doc_file or doc_url must be provided",
            });
        }
        const pythonResponse = await axios.post("http://vector_store:8000/upload", form, {
            headers: {
                ...form.getHeaders(),
            },
            timeout: 300000, // 5 minutes timeout
        });
        if (!pythonResponse.data.success) {
            return res.status(500).json({
                success: false,
                error: "Document processing failed",
                details: pythonResponse.data.full_content,
            });
        }
        const document = await prisma.documents.create({
            data: {
                name: originalFilename,
                path: doc_url || "",
                full_content: `Document processed into ${pythonResponse.data.chunks_count} chunks`,
                userId: userId,
            },
            include: {
                User: {
                    select: {
                        email: true,
                        first_name: true,
                    },
                },
            },
        });
        const fragmentPromises = [];
        for (let i = 0; i < pythonResponse.data.chunks_count; i++) {
            fragmentPromises.push(prisma.documentFragments.create({
                data: {
                    fragment_content: `Chunk ${i + 1} of ${pythonResponse.data.chunks_count}`,
                    fragment_order: i,
                    document_id: document.docId,
                    metadata: {
                        session_id: pythonResponse.data.session_id,
                        cache_key: pythonResponse.data.cache_key,
                        chunk_index: i,
                        total_chunks: pythonResponse.data.chunks_count,
                    },
                },
            }));
        }
        await Promise.all(fragmentPromises);
        return res.status(200).json({
            success: true,
            full_content: pythonResponse.data.full_content,
            summary: pythonResponse.data.summary,
            document: {
                id: document.docId,
                name: document.name,
                created_at: document.created_at,
                chunks_count: pythonResponse.data.chunks_count,
                session_id: pythonResponse.data.session_id,
                user: document.User,
            },
        });
    }
    catch (error) {
        console.error("Upload processing error:", error);
        if (axios.isAxiosError(error)) {
            if (error.code === "ECONNREFUSED") {
                return res.status(503).json({
                    success: false,
                    error: "Vector store service unavailable",
                });
            }
            if (error.response) {
                return res.status(error.response.status).json({
                    success: false,
                    error: "Document processing failed",
                    details: error.response.data?.detail || error.message,
                });
            }
        }
        return res.status(500).json({
            success: false,
            error: "Internal server error",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
}
export { uploadDocument };
//# sourceMappingURL=uploadDocument.js.map