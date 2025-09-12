// Queries the vector store for relevant document chunks based on user query
// Communicates with the Python FastAPI container to retrieve vectorized content
import axios from "axios";
import { z } from "zod";
import { getUserID } from "../postController.utils.js";
import prisma from "../../utils/prisma_client.js";
// Zod schemas for validation
const QueryRequest = z.object({
    user_email: z.email(),
    query: z.string().min(1).max(500),
    document_id: z.string().optional(),
    session_id: z.string(),
    top_k: z.number().min(1).max(20).default(5),
});
async function queryDocument(req, res) {
    try {
        // Validate input
        const validatedData = QueryRequest.parse(req.body);
        const { user_email, query, document_id, session_id, top_k } = validatedData;
        // Get user ID
        const userId = await getUserID(user_email);
        if (!userId) {
            return res.status(404).json({
                success: false,
                error: "User not found",
            });
        }
        // If document_id is provided, verify user owns the document
        if (document_id) {
            const document = await prisma.documents.findUnique({
                where: {
                    docId: document_id,
                },
                select: {
                    userId: true,
                    name: true,
                    document_fragments: {
                        select: {
                            metadata: true,
                        },
                        take: 1,
                    },
                },
            });
            if (!document) {
                return res.status(404).json({
                    success: false,
                    error: "Document not found",
                });
            }
            if (document.userId !== userId) {
                return res.status(403).json({
                    success: false,
                    error: "Access denied to document",
                });
            }
        }
        console.log(`Querying documents for user ${userId} with query: "${query}"`);
        // Query the vector store
        const pythonResponse = await axios.post(`http://vector_store:8000/retrieve`, {
            user_id: userId,
            query: query,
            session_id: session_id,
            top_k: top_k,
        }, {
            timeout: 30000, // 30 seconds timeout
            headers: {
                "Content-Type": "application/json",
            },
        });
        if (!pythonResponse.data.success) {
            return res.status(500).json({
                success: false,
                error: "Query processing failed",
            });
        }
        const { results, source } = pythonResponse.data;
        // Get document metadata for context
        let documentContext = null;
        if (document_id) {
            documentContext = await prisma.documents.findUnique({
                where: {
                    docId: document_id,
                },
                select: {
                    docId: true,
                    name: true,
                    created_at: true,
                    document_fragments: {
                        select: {
                            id: true,
                            fragment_order: true,
                            metadata: true,
                        },
                        orderBy: {
                            fragment_order: "asc",
                        },
                    },
                },
            });
        }
        // Log the query for analytics
        console.log(`Query processed: user=${userId}, query="${query}", results=${results.length}, source=${source}`);
        return res.status(200).json({
            success: true,
            query: query,
            results: results,
            metadata: {
                source: source,
                results_count: results.length,
                user_id: userId,
                document_context: documentContext,
                queried_at: new Date().toISOString(),
            },
        });
    }
    catch (error) {
        console.error("Document query error:", error);
        if (error instanceof z.ZodError) {
            return res.status(400).json({
                success: false,
                error: "Invalid request data",
                details: error,
            });
        }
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
                    error: "Query processing failed",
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
// Get user's document list
async function getUserDocuments(req, res) {
    try {
        const { user_email } = req.query;
        if (!user_email || typeof user_email !== "string") {
            return res.status(400).json({
                success: false,
                error: "user_email parameter is required",
            });
        }
        const userId = await getUserID(user_email);
        if (!userId) {
            return res.status(404).json({
                success: false,
                error: "User not found",
            });
        }
        const documents = await prisma.documents.findMany({
            where: {
                userId: userId,
            },
            select: {
                docId: true,
                name: true,
                created_at: true,
                document_fragments: {
                    select: {
                        id: true,
                        metadata: true,
                    },
                    take: 1,
                },
                _count: {
                    select: {
                        document_fragments: true,
                    },
                },
            },
            orderBy: {
                created_at: "desc",
            },
        });
        const documentsWithMetadata = documents.map((doc) => ({
            id: doc.docId,
            name: doc.name,
            created_at: doc.created_at,
            chunks_count: doc._count.document_fragments,
            session_id: doc.document_fragments[0]?.metadata?.session_id || null,
            cache_key: doc.document_fragments[0]?.metadata?.cache_key || null,
        }));
        return res.status(200).json({
            success: true,
            documents: documentsWithMetadata,
            count: documentsWithMetadata.length,
        });
    }
    catch (error) {
        console.error("Get user documents error:", error);
        return res.status(500).json({
            success: false,
            error: "Failed to retrieve documents",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
}
export { queryDocument, getUserDocuments };
//# sourceMappingURL=queryDocument.js.map