/**
 * Finds the Google Place ID for the salon, so it can be confirmed (never guessed) before use.
 *
 *   npm run google:find-place                       → searches for the salon by name and address
 *   npm run google:find-place -- "custom search"    → searches for your own text
 *
 * Needs GOOGLE_PLACES_API_KEY in backend/.env. Prints each match with its name, full address and
 * Place ID; copy the correct one into GOOGLE_PLACE_ID. The API key is never printed.
 */
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const DEFAULT_QUERY = 'Luxurious Looks Salon, Rachana Beverly Hills, Pancard Club Rd, Pune 411045';
// Parts of the salon's real address, used only to highlight likely matches for you to check.
const ADDRESS_HINTS = ['pancard club', '411045', 'rachana'];

interface SearchPlace {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  googleMapsUri?: string;
  rating?: number;
  userRatingCount?: number;
}

async function main() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!apiKey) {
    console.error('GOOGLE_PLACES_API_KEY is not set in backend/.env — add it first (see docs/environment-variables.md).');
    process.exit(1);
  }
  const query = process.argv.slice(2).join(' ').trim() || DEFAULT_QUERY;
  console.log(`Searching Google Places for: "${query}"\n`);

  const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.googleMapsUri,places.rating,places.userRatingCount',
    },
    body: JSON.stringify({ textQuery: query, languageCode: 'en', regionCode: 'IN' }),
    signal: AbortSignal.timeout(10_000),
  });
  const body = (await response.json()) as { places?: SearchPlace[]; error?: { status?: string; message?: string } };
  if (!response.ok) {
    console.error(`Google returned ${response.status} ${body.error?.status ?? ''}: ${body.error?.message ?? ''}`);
    process.exit(1);
  }

  const places = body.places ?? [];
  if (!places.length) {
    console.log('No matching places found. Try: npm run google:find-place -- "Luxurious Looks Salon Pune"');
    return;
  }
  places.forEach((place, index) => {
    const address = place.formattedAddress ?? '(no address)';
    const likely = ADDRESS_HINTS.some((hint) => address.toLowerCase().includes(hint));
    console.log(`${index + 1}. ${place.displayName?.text ?? '(no name)'}${likely ? '   ← address matches the salon' : ''}`);
    console.log(`   Address : ${address}`);
    console.log(`   Place ID: ${place.id}`);
    console.log(`   Rating  : ${place.rating ?? '–'} (${place.userRatingCount ?? 0} reviews)`);
    console.log(`   Maps    : ${place.googleMapsUri ?? '–'}\n`);
  });
  console.log('Open the Maps link to confirm it is your listing, then set GOOGLE_PLACE_ID=<Place ID> in backend/.env.');
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
