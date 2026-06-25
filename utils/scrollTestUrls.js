import fs from 'node:fs';
import path from 'node:path';

export const Brand_US = [
  {
    name: 'Vanity Fair US',
    region: 'US',
    origin: 'https://www.vanityfair.com',
    requiresLogin: true,
    urls: [
      {
        name: 'Cannes Film Festival 2026 Fashion',
        path: '/hollywood/photos/all-the-fashion-from-the-cannes-film-festival-2026',
      },
      {
        name: 'Met Gala 2026 theme winners - article',
        path: '/style/photos/met-gala-2026-theme-winners',
      },
      {
        name: 'Vanity Fair Live Met Gala 2026 - liveblog',
        path: '/live/met-gala-2026',
      },
      {
        name: 'Vanity Fair Oscar Party 2026 - gallery',
        path: '/hollywood/photos/see-all-the-photos-from-inside-the-vanity-fair-oscar-party',
      },
    ],
  },
  {
    name: 'Vanity Fair US Staging',
    region: 'staging',
    origin: 'https://stag.vanityfair.com',
    requiresLogin: true,
    urls: [
      {
        name: 'Cannes Film Festival 2026 Fashion - staging',
        path: '/hollywood/photos/all-the-fashion-from-the-cannes-film-festival-2026',
      },
      {
        name: 'Met Gala 2026 theme winners - article - staging',
        path: '/style/photos/met-gala-2026-theme-winners',
      },
      {
        name: 'Vanity Fair Live Met Gala 2026 - liveblog - staging',
        path: '/live/met-gala-2026',
      },
      {
        name: 'Vanity Fair Oscar Party 2026 - gallery - staging',
        path: '/hollywood/photos/see-all-the-photos-from-inside-the-vanity-fair-oscar-party',
      },
    ],
  },
  {
    name: 'Vogue US',
    region: 'US',
    origin: 'https://www.vogue.com',
    requiresLogin: true,
    urls: [
      {
        name: 'Met Gala 2026 Red Carpet',
        path: 'slideshow/met-gala-2026-red-carpet-celebrity-arrivals-live',
      },
      {
        name: 'Golden Globes 2026 Best Dressed Stars - gallery_with_videos',
        path: '/slideshow/best-dressed-stars-golden-globes-2026-red-carpet',
      },
      {
        name: 'Everything to Know Met Gala - article',
        path: '/article/everything-to-know-met-gala?ao_test=GAPTest_crown',
      },
      {
        name: 'Met Gala Event Tag - bundle',
        path: '/tag/event/met-gala?ao_test=GAPTest_crown',
      },
    ],
  },
  {
    name: 'Vogue US Staging',
    region: 'staging',
    origin: 'https://stag.vogue.com',
    requiresLogin: true,
    urls: [
      {
        name: 'Met Gala 2026 Red Carpet',
        path: 'slideshow/met-gala-2026-red-carpet-celebrity-arrivals-live',
      },
      {
        name: 'Golden Globes 2026 Best Dressed Stars - gallery_with_videos',
        path: '/slideshow/best-dressed-stars-golden-globes-2026-red-carpet',
      },
      {
        name: 'Everything to Know Met Gala - article',
        path: '/article/everything-to-know-met-gala?ao_test=GAPTest_crown',
      },
      {
        name: 'Met Gala Event Tag - bundle',
        path: '/tag/event/met-gala?ao_test=GAPTest_crown',
      },
    ],
  },
  {
    name: 'Glamour US',
    region: 'US',
    origin: 'https://www.glamour.com',
    requiresLogin: true,
    urls: [
      {
        name: 'Met Gala 2026 dresses of all time',
        path: 'gallery/best-met-gala-dresses-of-all-time',
      },
    ],
  },
  {
    name: 'Glamour US Staging',
    region: 'staging',
    origin: 'https://stag.glamour.com',
    requiresLogin: true,
    urls: [
      {
        name: 'Met Gala 2026 dresses of all time - staging',
        path: 'gallery/best-met-gala-dresses-of-all-time',
      },
    ],
  },
  {
    name: 'Teen Vogue US',
    region: 'US',
    origin: 'https://www.teenvogue.com',
    requiresLogin: true,
    urls: [
      {
        name: 'Met Gala 2026 dress code right you decide - gallery',
        path: '/gallery/did-these-celebs-get-the-met-gala-2026-dress-code-right-you-decide',
      },
    ],
  },
  {
    name: 'Teen Vogue US Staging',
    region: 'staging',
    origin: 'https://stag.teenvogue.com',
    requiresLogin: true,
    urls: [
      {
        name: 'Met Gala 2026 dress code right you decide - gallery - staging',
        path: '/gallery/did-these-celebs-get-the-met-gala-2026-dress-code-right-you-decide',
      },
    ],
  },
  {
    name: 'GQ US',
    region: 'US',
    origin: 'https://www.gq.com',
    requiresLogin: true,
    urls: [
      {
        name: 'BTS GQ Cover Story - article',
        path: '/story/bts-begins-again-gq-cover-story-march-2026-interview',
      },
      {
        name: 'Met Gala 2026 Red Carpet',
        path: '/gallery/met-gala-2026-red-carpet',
      },
    ],
  },
  {
    name: 'GQ US Staging',
    region: 'staging',
    origin: 'http://stag.gq.com',
    requiresLogin: true,
    urls: [
      {
        name: 'BTS GQ Cover Story - article - staging',
        path: '/story/bts-begins-again-gq-cover-story-march-2026-interview',
      },
      {
        name: 'Met Gala 2026 Red Carpet - staging',
        path: '/gallery/met-gala-2026-red-carpet',
      },
    ],
  },
  {
    name: 'Wired US',
    region: 'US',
    origin: 'https://www.wired.com',
    requiresLogin: true,
    urls: [
      {
        name: 'The Big Interview Podcast Matt Garman CEO AWS - article',
        path: '/story/the-big-interview-podcast-matt-garman-ceo-aws/',
      },
      {
        name: 'Best Eco Friendly Cleaning Products - gallery',
        path: '/gallery/best-eco-friendly-cleaning-products/',
      },
      {
        name: 'The Best Gifts for Dads 2026 - article',
        path: '/story/the-best-gifts-for-dads-2026/',
      },
    ],
  },
  {
    name: 'Wired US Staging',
    region: 'staging',
    origin: 'https://stag2.wired.com',
    requiresLogin: true,
    urls: [
      {
        name: 'The Big Interview Podcast Matt Garman CEO AWS - article - staging',
        path: '/story/the-big-interview-podcast-matt-garman-ceo-aws/',
      },
      {
        name: 'Best Eco Friendly Cleaning Products - gallery - staging',
        path: '/gallery/best-eco-friendly-cleaning-products/',
      },
      {
        name: 'The Best Gifts for Dads 2026 - article - staging',
        path: '/story/the-best-gifts-for-dads-2026/',
      },
    ],
  },
];

export const Brand_nonUS = [
  {
    name: 'Vogue UK',
    region: 'nonUS',
    origin: 'https://www.vogue.co.uk',
    requiresLogin: true,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet Fashion',
        path: '/gallery/met-gala-2025-red-carpet-fashion',
      },
    ],
  },
  {
    name: 'Vogue Spain',
    region: 'nonUS',
    origin: 'https://www.vogue.es',
    requiresLogin: true,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet',
        path: '/galerias/met-gala-2025-alfombra-roja-looks-vestidos',
      },
    ],
  },
  {
    name: 'Vogue Germany',
    region: 'nonUS',
    origin: 'https://www.vogue.de',
    requiresLogin: true,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet',
        path: '/galerie/met-gala-2025-roter-teppich-alle-looks',
      },
    ],
  },
  {
    name: 'Vogue France',
    region: 'nonUS',
    origin: 'https://www.vogue.fr',
    requiresLogin: true,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet',
        path: '/galerie/met-gala-2025-tous-les-looks-tapis-rouge-stars',
      },
    ],
  },
  {
    name: 'Vogue Italy',
    region: 'nonUS',
    origin: 'https://www.vogue.it',
    requiresLogin: false,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet',
        path: '/gallery/met-gala-2025-red-carpet',
      },
    ],
  },
  {
    name: 'Vogue Mexico',
    region: 'nonUS',
    origin: 'https://www.vogue.mx',
    requiresLogin: false,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet',
        path: '/galeria/met-gala-2025-alfombra-roja',
      },
    ],
  },
  {
    name: 'Vogue Taiwan',
    region: 'nonUS',
    origin: 'https://www.vogue.com.tw',
    requiresLogin: false,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet',
        path: '/galerie/met-gala-2025-red-carpet',
      },
    ],
  },
  {
    name: 'Vogue India',
    region: 'nonUS',
    origin: 'https://www.vogue.in',
    requiresLogin: false,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet',
        path: '/gallery/met-gala-2025-red-carpet',
      },
    ],
  },
  {
    name: 'Vogue Japan',
    region: 'nonUS',
    origin: 'https://www.vogue.co.jp',
    requiresLogin: false,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet Fashion',
        path: '/gallery/met-gala-2025-red-carpet-fashion',
      },
    ],
  },
  {
    name: 'Vanity Fair Italy',
    region: 'nonUS',
    origin: 'https://www.vanityfair.it',
    requiresLogin: false,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet',
        path: '/gallery/met-gala-2025-outfit-look-red-carpet-abiti-vestiti-foto',
      },
    ],
  },
  {
    name: 'Glamour Spain',
    region: 'nonUS',
    origin: 'https://www.glamour.es',
    requiresLogin: false,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet',
        path: '/galerias/met-gala-2025-looks-alfombra-roja',
      },
    ],
  },
  {
    name: 'Glamour UK',
    region: 'nonUS',
    origin: 'https://www.glamourmagazine.co.uk',
    requiresLogin: false,
    urls: [
      {
        name: 'Met Gala 2025 Red Carpet',
        path: '/gallery/met-gala-2025-red-carpet',
      },
    ],
  },
  {
    name: 'GQ UK',
    region: 'nonUS',
    origin: 'https://www.gq-magazine.co.uk',
    requiresLogin: true,
    urls: [
      {
        name: 'Watches at the Met Gala 2025',
        path: '/gallery/watches-at-the-met-gala-2025',
      },
    ],
  },
];

function normalizeRuntimeBrand(brand) {
  return {
    name: brand.name,
    region: brand.region,
    origin: brand.origin,
    requiresLogin: Boolean(brand.requiresLogin),
    urls: (brand.urls || []).map((url) => ({
      name: url.name,
      path: url.path || url.url,
    })),
  };
}

function readRuntimeScrollTestBrands() {
  const configPath = process.env.SCROLL_TEST_CONFIG_PATH;
  if (!configPath) {
    return null;
  }

  const resolvedConfigPath = path.isAbsolute(configPath) ? configPath : path.resolve(process.cwd(), configPath);
  const runtimeConfig = JSON.parse(fs.readFileSync(resolvedConfigPath, 'utf8'));
  const runtimeBrands = Array.isArray(runtimeConfig.brands) ? runtimeConfig.brands : [];

  if (!runtimeBrands.length) {
    throw new Error(`No brands were found in runtime scroll config: ${resolvedConfigPath}`);
  }

  return runtimeBrands.map(normalizeRuntimeBrand);
}

export const scrollTestBrands = readRuntimeScrollTestBrands() ?? [...Brand_US, ...Brand_nonUS];

const gqUsBrand = scrollTestBrands.find((brand) => brand.name === 'GQ US') ?? Brand_US.find((brand) => brand.name === 'GQ US');

export const scrollTestUrls = gqUsBrand.urls.map(({ name, path }) => ({
  name,
  url: new URL(path, 'https://www.gq.com').toString(),
}));
