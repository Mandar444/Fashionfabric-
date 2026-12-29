-- Run this SQL in your Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor -> New Query)
-- Matches prisma/schema.prisma and sets up the public "catalogue" Storage bucket.

-- 1. User (Admin & Auth)
CREATE TABLE IF NOT EXISTS "User" (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT,
    role TEXT DEFAULT 'user' NOT NULL,
    "otpCode" TEXT,
    "otpExpires" TIMESTAMP(3),
    "otpVerified" BOOLEAN DEFAULT false NOT NULL,
    "loginAttempts" INTEGER DEFAULT 0 NOT NULL,
    "lockUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Catalogue
CREATE TABLE IF NOT EXISTS "Catalogue" (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    subtitle TEXT,
    description TEXT,
    category TEXT NOT NULL,
    "coverImage" TEXT NOT NULL,
    "pdfUrl" TEXT NOT NULL,
    "pageImages" TEXT[] DEFAULT '{}',
    color TEXT DEFAULT 'bg-neutral-100' NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "publishedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    published BOOLEAN DEFAULT true NOT NULL
);

-- 3. Download
CREATE TABLE IF NOT EXISTS "Download" (
    id TEXT PRIMARY KEY,
    "catalogueId" TEXT NOT NULL,
    "userName" TEXT,
    "userEmail" TEXT,
    "userPhone" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "downloadedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT "Download_catalogueId_fkey" FOREIGN KEY ("catalogueId")
        REFERENCES "Catalogue"(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- 4. FileUpload
CREATE TABLE IF NOT EXISTS "FileUpload" (
    id TEXT PRIMARY KEY,
    "fileName" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "uploadedBy" TEXT,
    "catalogueId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 5. CatalogueSubmission
CREATE TABLE IF NOT EXISTS "CatalogueSubmission" (
    id TEXT PRIMARY KEY,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    email TEXT NOT NULL,
    "companyName" TEXT,
    "phoneNumber" TEXT NOT NULL,
    country TEXT NOT NULL,
    state TEXT NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "otpVerified" BOOLEAN DEFAULT false NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 6. BlogPost
CREATE TABLE IF NOT EXISTS "BlogPost" (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    image TEXT NOT NULL,
    category TEXT DEFAULT 'BLOG' NOT NULL,
    author TEXT DEFAULT 'BLOGUSER' NOT NULL,
    published BOOLEAN DEFAULT false NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "publishedAt" TIMESTAMP(3)
);

-- 7. Enquiry
CREATE TABLE IF NOT EXISTS "Enquiry" (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 8. BannedIP
CREATE TABLE IF NOT EXISTS "BannedIP" (
    id TEXT PRIMARY KEY,
    ip TEXT UNIQUE NOT NULL,
    reason TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS "Download_catalogueId_idx" ON "Download"("catalogueId");
CREATE INDEX IF NOT EXISTS "Catalogue_published_idx" ON "Catalogue"(published);
CREATE INDEX IF NOT EXISTS "FileUpload_catalogueId_idx" ON "FileUpload"("catalogueId");
CREATE INDEX IF NOT EXISTS "CatalogueSubmission_email_idx" ON "CatalogueSubmission"(email);
CREATE INDEX IF NOT EXISTS "CatalogueSubmission_phoneNumber_idx" ON "CatalogueSubmission"("phoneNumber");
CREATE INDEX IF NOT EXISTS "CatalogueSubmission_createdAt_idx" ON "CatalogueSubmission"("createdAt");
CREATE INDEX IF NOT EXISTS "BlogPost_slug_idx" ON "BlogPost"(slug);
CREATE INDEX IF NOT EXISTS "BlogPost_published_idx" ON "BlogPost"(published);
CREATE INDEX IF NOT EXISTS "BlogPost_createdAt_idx" ON "BlogPost"("createdAt");

-- 9. Supabase Storage: Public "catalogue" bucket for PDFs, covers, and blog images
INSERT INTO storage.buckets (id, name, public)
VALUES ('catalogue', 'catalogue', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read access for catalogue bucket" ON storage.objects;
CREATE POLICY "Public read access for catalogue bucket"
ON storage.objects FOR SELECT
USING (bucket_id = 'catalogue');
