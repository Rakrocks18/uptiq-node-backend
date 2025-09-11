-- CreateTable
CREATE TABLE "public"."documents" (
    "docId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "full_content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("docId")
);

-- CreateTable
CREATE TABLE "public"."document_fragments" (
    "id" TEXT NOT NULL,
    "fragment_content" TEXT NOT NULL,
    "fragment_order" INTEGER NOT NULL,
    "metadata" JSONB,
    "document_id" TEXT NOT NULL,

    CONSTRAINT "document_fragments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ChatHistory" (
    "chatId" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,

    CONSTRAINT "ChatHistory_pkey" PRIMARY KEY ("chatId")
);

-- CreateTable
CREATE TABLE "public"."User" (
    "id" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "middle_name" TEXT,
    "last_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserAuth" (
    "userId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,

    CONSTRAINT "UserAuth_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "public"."Tokens" (
    "userId" TEXT NOT NULL,
    "accessToken" TEXT NOT NULL,
    "refreshToken" TEXT NOT NULL,

    CONSTRAINT "Tokens_pkey" PRIMARY KEY ("userId")
);

-- CreateIndex
CREATE UNIQUE INDEX "document_fragments_document_id_fragment_order_key" ON "public"."document_fragments"("document_id", "fragment_order");

-- CreateIndex
CREATE UNIQUE INDEX "ChatHistory_document_id_key" ON "public"."ChatHistory"("document_id");

-- CreateIndex
CREATE UNIQUE INDEX "UserAuth_email_key" ON "public"."UserAuth"("email");

-- CreateIndex
CREATE UNIQUE INDEX "UserAuth_passwordHash_key" ON "public"."UserAuth"("passwordHash");

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."document_fragments" ADD CONSTRAINT "document_fragments_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("docId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ChatHistory" ADD CONSTRAINT "ChatHistory_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("docId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserAuth" ADD CONSTRAINT "UserAuth_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Tokens" ADD CONSTRAINT "Tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
