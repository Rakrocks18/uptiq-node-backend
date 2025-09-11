// Takes the document from the user and forwards it to the python docker container which runs fastAPI on the same dockerNetwork
// It takes the document url and sends it as an api call to fastAPI server

import axios from "axios";
import type { Request, Response } from "express";
import { DocUrl, UserEmail } from "../../types/zod_schemas.js";
import { getUserID } from "../postController.utils.js";
import prisma from "../../utils/prisma_client.js";
import { URL } from "url";

interface PythonResponse {
  success: boolean;
  message: string;
  session_id: string;
  chunks_count: number;
  cache_key: string;
}

async function uploadDocument(req: Request, res: Response) {
  let doc_url: string = req.body.doc_url;
  let user_email: string = req.body.user_email;
  let userId: string | undefined = "";

  try {
    doc_url = DocUrl.parse(doc_url);
    user_email = UserEmail.parse(user_email);
    userId = await getUserID(user_email);

    if (!userId) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }
  } catch (error) {
    console.error("Validation error:", error);
    return res.status(400).json({
      success: false,
      error: "Invalid input data",
    });
  }

  try {
    // Send document to Python container for processing
    console.log(
      `Sending document ${doc_url} to vector store for user ${userId}`,
    );

    const pythonResponse = await axios.post<PythonResponse>(
      "http://vector_store:8000/upload",
      {
        doc_url: doc_url,
        userId: userId,
      },
      {
        timeout: 300000, // 5 minutes timeout for document processing
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    if (!pythonResponse.data.success) {
      return res.status(500).json({
        success: false,
        error: "Document processing failed",
        details: pythonResponse.data.message,
      });
    }

    // Extract filename from URL for database storage
    const urlObj = new URL(doc_url);
    const originalFilename =
      urlObj.pathname.split("/").pop() || "unknown_document";

    // Store document metadata in PostgreSQL
    const document = await prisma.documents.create({
      data: {
        name: originalFilename,
        path: doc_url, // Store original URL as path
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

    // Create document fragments entries
    const fragmentPromises = [];
    for (let i = 0; i < pythonResponse.data.chunks_count; i++) {
      fragmentPromises.push(
        prisma.documentFragments.create({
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
        }),
      );
    }

    await Promise.all(fragmentPromises);

    console.log(
      `Successfully processed document ${document.docId} with ${pythonResponse.data.chunks_count} fragments`,
    );

    return res.status(200).json({
      success: true,
      message: "Document uploaded and processed successfully",
      document: {
        id: document.docId,
        name: document.name,
        created_at: document.created_at,
        chunks_count: pythonResponse.data.chunks_count,
        session_id: pythonResponse.data.session_id,
        user: document.User,
      },
    });
  } catch (error) {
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
