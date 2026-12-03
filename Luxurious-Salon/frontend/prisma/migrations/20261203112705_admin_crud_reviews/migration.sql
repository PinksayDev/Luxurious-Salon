-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "notes" VARCHAR(1000);

-- CreateTable
CREATE TABLE "reviews" (
    "id" TEXT NOT NULL,
    "authorName" VARCHAR(120) NOT NULL,
    "rating" INTEGER NOT NULL,
    "text" VARCHAR(4000) NOT NULL,
    "reviewDate" DATE,
    "photoUrl" VARCHAR(1000),
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "key" VARCHAR(80) NOT NULL,
    "value" VARCHAR(2000) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "reviews_isVisible_sortOrder_idx" ON "reviews"("isVisible", "sortOrder");

-- Starting content: the genuine Google reviews that were on the old website, and the Google links.
INSERT INTO "reviews" ("id", "authorName", "rating", "text", "sortOrder", "updatedAt") VALUES
  ('seedreviewprachi01', 'Prachi Sakhare', 5, 'Visited the Luxurious Looks Salon, with Varsha as my beautician. She was professional, knowledgeable, and comforting. She offered a consultation, followed with hair wash, spa treatment, styling, and a much needed massage. It was a great experience, highly recommend. 👏🏻', 1, CURRENT_TIMESTAMP),
  ('seedreviewdamini01', 'Damini Nirmal', 5, 'Very satisfied with service. I took hair Botox treatment and I am really happy with the end result. My hairs looks healthy and shiny. Harsha ma’am was very polite and professional at the same time. Thanks luxurious looks salon team for doing such a great job', 2, CURRENT_TIMESTAMP),
  ('seedreviewchaitali01', 'Chaitali Mandal', 5, 'I had an absolutely incredible experience here with the beautician Ms Harsha, I made a very last moment appointment for a rica waxing and not only was super professional but also very fast. We have a spick and span salon as well and the hospitality is great too. I’d love to visit again.', 3, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "site_settings" ("key", "value", "updatedAt") VALUES
  ('reviews.googleMapsUrl', 'https://www.google.com/maps/search/?api=1&query=Luxurious%20Looks%20Salon%20Baner%20Pune', CURRENT_TIMESTAMP),
  ('reviews.writeReviewUrl', 'https://www.google.com/maps/search/?api=1&query=Luxurious%20Looks%20Salon%20Baner%20Pune', CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;
