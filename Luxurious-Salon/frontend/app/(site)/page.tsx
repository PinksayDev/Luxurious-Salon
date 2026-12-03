import type { Metadata } from "next";
import { HomeSeo } from "@/components/seo/HomeSeo";
import { About } from "@/components/site/About";
import { Banner } from "@/components/site/Banner";
import { Booking } from "@/components/site/Booking";
import { BookingProvider } from "@/components/site/BookingProvider";
import { Contact } from "@/components/site/Contact";
import { FeaturedTreatments } from "@/components/site/FeaturedTreatments";
import { Gallery } from "@/components/site/Gallery";
import { Hero } from "@/components/site/Hero";
import { Services } from "@/components/site/Services";
import { Testimonials } from "@/components/site/Testimonials";
import { FEATURED_TREATMENTS, GALLERY_IMAGES, SERVICES, TESTIMONIALS, TIME_SLOTS } from "@/lib/content";
import { getPublishedReviews } from "@/lib/server/site-reviews";
import { listVisibleGallery } from "@/lib/server/gallery";
import { getGoogleReviews } from "@/lib/server/reviews";
import { listActiveServices } from "@/lib/server/services";
import type { GoogleReviewsData, PublicGalleryImage, PublicService, GalleryImage, SalonService } from "@/types/content";

// The homepage is cached, so visitors get it instantly instead of waiting for the database to wake up.
// Admin changes to services and gallery refresh it straight away (see lib/server/public-cache.ts);
// otherwise it is rebuilt in the background at most every 10 minutes (e.g. for live Google reviews).
export const revalidate = 600;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

async function loadPublicContent() {
  // Read straight from the database and Google (on the server), so no separate backend is needed.
  // If one of them fails, the website shows its built-in content for that section instead.
  const [servicesResult, galleryResult, reviewsResult, savedReviewsResult] = await Promise.allSettled([
    listActiveServices() as Promise<PublicService[]>,
    listVisibleGallery() as Promise<PublicGalleryImage[]>,
    getGoogleReviews() as Promise<GoogleReviewsData>,
    getPublishedReviews(),
  ]);

  const apiServices = servicesResult.status === "fulfilled" ? servicesResult.value : null;
  const apiGallery = galleryResult.status === "fulfilled" ? galleryResult.value : null;

  const services: SalonService[] = apiServices?.length
    ? apiServices.map((service, index) => ({
        id: service.id,
        slug: service.slug,
        name: service.name,
        category: service.category,
        description: service.description,
        bookingName: service.name,
        image: {
          src: service.imageUrl || SERVICES[index]?.image.src || SERVICES[0].image.src,
          alt: service.imageAlt || service.name,
          width: 800,
          height: 1000,
        },
      }))
    : SERVICES;

  const gallery: GalleryImage[] = apiGallery?.length
    ? apiGallery.map((image) => ({
        src: image.imageUrl,
        alt: image.altText,
        width: image.width || 1200,
        height: image.height || 900,
        caption: image.title,
      }))
    : GALLERY_IMAGES;

  // Live Google reviews when the Google API is set up; otherwise the reviews entered in the admin panel (Reviews page).
  const liveReviews = reviewsResult.status === "fulfilled" && reviewsResult.value.status === "ok" ? reviewsResult.value : null;
  const savedReviews = savedReviewsResult.status === "fulfilled" ? savedReviewsResult.value : null;
  const googleReviews = liveReviews ?? savedReviews;

  return { services, gallery, googleReviews };
}
// The homepage, in the same section order as the original index.html.
export default async function HomePage() {
  const { services, gallery, googleReviews } = await loadPublicContent();
  // The backend books by database ID. If the backend was unreachable (built-in fallback list, no IDs),
  // the id is empty and the booking form asks visitors to call instead of sending a request that would fail.
  const bookingServices = services.map((service) => ({
    id: service.id ?? "",
    name: service.bookingName,
  }));

  return (
    <BookingProvider>
      <main id="main">
        <Hero />
        <About />
        <Services services={services} />
        <FeaturedTreatments treatments={FEATURED_TREATMENTS} />
        <Banner />
        <Gallery images={gallery} />
        <Testimonials testimonials={TESTIMONIALS} google={googleReviews} />
        <HomeSeo />
        <Booking serviceOptions={bookingServices} timeSlots={TIME_SLOTS} />
        <Contact />
      </main>
    </BookingProvider>
  );
}
