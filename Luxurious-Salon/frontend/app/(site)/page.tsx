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
import type { GoogleReviewsData, PublicGalleryImage, PublicService, GalleryImage, SalonService } from "@/types/content";

async function loadPublicContent() {
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002").replace(/\/+$/, "");

  const [servicesResult, galleryResult, reviewsResult] = await Promise.allSettled([
    fetch(`${baseUrl}/api/services`, { cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error("Services unavailable");
      const json = await response.json();
      return json.data as PublicService[];
    }),
    fetch(`${baseUrl}/api/gallery`, { cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error("Gallery unavailable");
      const json = await response.json();
      return json.data as PublicGalleryImage[];
    }),
    // Google reviews come through our backend, which holds the API key and caches Google's answer.
    fetch(`${baseUrl}/api/reviews`, { cache: "no-store", signal: AbortSignal.timeout(10_000) }).then(async (response) => {
      if (!response.ok) throw new Error("Reviews unavailable");
      const json = await response.json();
      return json.data as GoogleReviewsData;
    }),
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

  const googleReviews = reviewsResult.status === "fulfilled" ? reviewsResult.value : null;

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
        <Booking serviceOptions={bookingServices} timeSlots={TIME_SLOTS} />
        <Contact />
      </main>
    </BookingProvider>
  );
}
