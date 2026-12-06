/// DATA FOR THE ENTIRE APPLICATION
/// Every section gets the data it displays from here. Each project, each workplace, etc. are all computed and stored here. This is basically a local database.

import { techIconPaths } from './techIconPaths';

// ---------------------------------------------------------------------------
// Projects (portfolio grid)
// ---------------------------------------------------------------------------
export type GridClass =
  | 'col-span-1 md:col-span-1 lg:col-span-8'
  | 'col-span-1 md:col-span-1 lg:col-span-7'
  | 'col-span-1 md:col-span-1 lg:col-span-6'
  | 'col-span-1 md:col-span-1 lg:col-span-5'
  | 'col-span-1 md:col-span-1 lg:col-span-4'
  | 'col-span-1 md:col-span-1 lg:col-span-3';
export type CardClass =
  'card' | 'card card-featured' | 'card card-highlight' | 'card card-laanc';

const publicBase = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');

export interface Project {
  id: string;
  title: string;
  description: string;
  /** Filename in src/assets/imgs/ for Astro Image optimization */
  imageKey: string;
  lightboxImageKey?: string;
  lightboxDetails?: string;
  /** Optional: filename in public/videos/ (e.g. "demo.mp4") to play in the project modal */
  videoKey?: string;
  /** Optional gif in src/assets/imgs. The still (imageKey) loads first; this swaps in after the first scroll. */
  loadedGifKey?: string;
  tags: string[];
  gridClass: GridClass;
  cardClass: CardClass;
  ctaUrl?: string; // Added: Optional link URL
  ctaText?: string; // Added: Optional button label
  thumbWidth?: number; // Added: Optional thumbnail width
  thumbHeight?: number; // Added: Optional thumbnail height
}

export const projects: Project[] = [
  {
    id: 'jewelml',
    title: 'Jewel ML: 3D Product Generator',
    description:
      "At Jewel ML I worked on product recommendations for e-commerce. I also built Shop3D, which turns a garment's normal photos into a 3D model shoppers can spin and relight.",
    lightboxDetails: `
# Jewel ML: 3D Product Generator

At **Jewel ML** I worked on AI model generation for e-commerce. Computing product recommendations, capturing recently viewed items. I also built **Shop3D** which turns a garment's ordinary product photos into an interactive 3D model shoppers can spin around and view from different angles under relightable HDRI environments.

### Pipeline
* **2D pre-pass**: Never send a raw catalog person to a reconstructor. Isolate the garment first. Ghost v2 / Flux Kontext rewrites sheer, sequin, and print shots into empty product plates.
* **Hunyuan3D-2mv**: Front and back plates only. The hull *is* the dress. Straps, bandeau, drape, and bow stay in the mesh instead of being invented.
* **Fit, don't replace**: Align the hull to the mannequin from plate height, then SDF-push vertices 4 mm off the body. Earlier "fitted shell" paths shredded sequins onto the hips.
* **Cylindrical bake**: Project the same photo plates onto that hull so sequins and prints stay photographic, not redrawn by a paint model.

### Lighting
Shop3D relights the fitted GLB under Beach and Nightclub HDRIs without rebaking.

<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 not-prose my-4">
  <figure>
    <img src="${publicBase}/imgs/shop3d.png" alt="Guess sequin mini on the female mannequin in the Nightclub HDRI" class="rounded-lg border border-slate-800 w-full" />
    <figcaption class="mt-2 font-mono text-xs text-cyan-300/80 uppercase tracking-wider">Nightclub</figcaption>
  </figure>
  <figure>
    <img src="${publicBase}/imgs/shop3d-beach.png" alt="Guess sequin mini on the female mannequin in the Beach HDRI" class="rounded-lg border border-slate-800 w-full" />
    <figcaption class="mt-2 font-mono text-xs text-cyan-300/80 uppercase tracking-wider">Beach</figcaption>
  </figure>
</div>
    `,
    imageKey: 'shop3d.jpg',
    loadedGifKey: 'shop3d.gif',
    lightboxImageKey: 'shop3d.png',
    videoKey: 'revolve.mp4',
    ctaUrl: 'https://github.com/jml-derek-scott/revolve',
    ctaText: 'Goto Repository',
    tags: ['Python', 'Three.js', 'Hugging Face', 'Claude'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-6',
    cardClass: 'card card-featured',
    thumbWidth: 850,
    thumbHeight: 400,
  },
  {
    id: 'blog',
    title: 'huement.com Blog',
    description:
      'My tech blog. Statamic, with Laravel Livewire under it. I wrote the posts, made the art, and built the site.',
    lightboxDetails: `
# huement.com Blog

My tech blog. **Statamic** on top, **Laravel Livewire** under it.

* Lighthouse is 97 on performance, and 100 on SEO, accessibility, best practices, and PWA.
* PHP 8.3 and Livewire. I built the site.
* The posts, the art, and the interactive bits are mine.
* Open-graph cards are generated, and deploys go out through CI.
    `,
    imageKey: 'huement-blog-recording.jpg',
    loadedGifKey: 'huement-blog-recording.gif',
    videoKey: 'huement-blog-recording.mp4',
    tags: ['Laravel', 'PHP', 'TypeScript', 'PostgreSQL', 'Tailwind'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-6',
    cardClass: 'card card-featured',
    ctaUrl: 'https://huement.com/blog',
    ctaText: 'Read Blog',
    thumbWidth: 850,
    thumbHeight: 400,
  },
  {
    id: 'luma',
    title: 'Luma Shapes',
    description:
      'Sensory Game created for babies. It plays pleasing musical chords and offers bright shapes and fun animations upon interacting with the shapes and characters. I coded this game using Godot Engine, and it is available for Android devices. The pixel art was generated mostly through Higgsfield.ai.',
    lightboxDetails: `
# Luma Shapes

A sensory game for babies and toddlers. Tap a shape, get a sound and a little animation. It's on Android.

* Godot and GDScript. The tap has to respond right away or a baby just smacks the screen.
* Hitting a shape plays a chord or walks up a scale.
* Most of the pixel art started in **Higgsfield.ai**. I cleaned it up after that.
* It runs on Android phones, including the slower ones.
    `,
    imageKey: 'luma.jpg',
    loadedGifKey: 'luma.gif',
    videoKey: 'luma_luma.mp4',
    tags: ['Android', 'Go'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-4',
    ctaUrl:
      'https://play.google.com/store/apps/details?id=com.huement.lumashapes&hl=en_US',
    ctaText: 'Google PlayStore',
    cardClass: 'card',
  },
  {
    id: 'cookie',
    title: 'Cookie Sleuth Browser Extension',
    description:
      'Free Chrome Extension for Affiliate Marketing Fraud detection and prevention. It allows you to scan your browser for suspicious activity and block malicious cookies.',
    lightboxDetails: `
# Cookie Sleuth

A free Chrome extension that looks for affiliate-marketing fraud and bad cookies.

* Tells a real affiliate click apart from someone stealing the credit.
* Uses Lempel-Ziv on the navigation path to catch traffic that looks made up.
* Finds ad-tech cookie sync loops hiding in the background and shuts them down.
* Scores what it sees so you can tell a real problem from noise.
    `,
    imageKey: 'cookie-sq.jpg',
    loadedGifKey: 'cookie-sq.gif',
    lightboxImageKey: 'cookie.png',
    tags: ['React.js', 'TypeScript', 'SQLite', 'Browsers'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-4',
    cardClass: 'card',
    ctaUrl: 'https://github.com/huement/cookie_sleuth',
    ctaText: 'Goto Repository',
    thumbWidth: 400,
    thumbHeight: 400,
  },
  {
    id: 'cosmic',
    title: 'Cosmic Wave',
    description:
      "An amazing Web Component! Univerally usable! This small library draws those \'cosmic wave\' SVGs (as well as angled polygon shapes). It is featured heavily in this portfolio as the animated dividers. Works with any framework, and is MIT licensed.",
    lightboxDetails: `
# Cosmic Wave

Draws the wave graphics as SVG, in the browser. No image files.

* The waves are math, drawn as vectors.
* You can change frequency, amplitude, decay, and how many dots show up.
* Plain JavaScript. It stays quick enough to sit in a page.
    `,
    imageKey: 'cosmic-sq.png',
    lightboxImageKey: 'cosmic.png',
    tags: ['JavaScript', 'Browsers', 'TypeScript'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-4',
    cardClass: 'card',
    ctaUrl: 'https://huement.github.io/CosmicWave/',
    ctaText: 'Live Demo',
    thumbWidth: 400,
    thumbHeight: 400,
  },
  {
    id: 'youtube',
    title: 'Barebones Code',
    description:
      'My YouTube channel, powered by my animation skills and a good bit of AI. Each video focuses on a tech or coding topic, such as React features, AI IDE reviews, software deep dives, image / video / audio generation, or anything else going on in the tech space.',
    lightboxDetails: `
# Barebones Code

My YouTube channel. Tech and coding videos. I animate them, and a good bit of the production is AI.

* React tooling, local LLMs, and how I actually work.
* Motion graphics, plus AI visuals when they help explain the thing.
* Benchmarks, hardware teardowns, and tutorials.
    `,
    imageKey: 'bare.jpg',
    loadedGifKey: 'bare-thumb.gif',
    lightboxImageKey: 'bare-600.gif',
    videoKey: 'bones-intro.mp4',
    tags: ['YouTube', 'React.js', 'Typescript', 'Browsers', 'Claude'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-7',
    cardClass: 'card card-highlight',
    ctaUrl: 'https://youtube.com/@barebonescode',
    ctaText: 'Visit Channel',
    thumbWidth: 600,
    thumbHeight: 340,
  },
  {
    id: 'trend',
    title: 'TrendForge',
    description:
      "A web application for visualizing and analyzing trends. We call it 'Narrative Arbitrage', and TrendForge uses the latest Tailwind v4, React 18, Typescript, PHP and various AI tools, including LLAMA, XAI, OpenAI's GPT-4, HuggingFace Models, and much more.",
    lightboxDetails: `
# TrendForge

A trend viewer. We call the idea **Narrative Arbitrage**. It reads several models and shows what they're picking up.

* Pulls from Llama, xAI, GPT-4, and Hugging Face models.
* Similarity search with Postgres and **PGVector**.
* A WordPress plugin that suggests stories in the editor.
* Tailwind v4, React 18, TypeScript, Volt, and OpenAPI.
    `,
    imageKey: 'trendforge.png',
    tags: [
      'Hugging Face',
      'PostgreSQL',
      'Laravel',
      'Tailwind',
      'React.js',
      'TypeScript',
      'AWS',
    ],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-5',
    cardClass: 'card',
    ctaUrl: 'https://trendforge.huement.com',
    ctaText: 'Goto TF Website',
    thumbWidth: 850,
    thumbHeight: 400,
  },
  {
    id: 'flightplan',
    title: 'FlightPlan App',
    description:
      'Project I worked on from the planning stage to the client hand-off. Involved building & then flying drones via flightplans users generated on the Web and Android versions of the application.',
    lightboxDetails: `
# FlightPlan App

Drone flight planning. People draw a plan on the web or in the Android app, then fly it.

* Draw a boundary on the map and it builds the waypoint grid.
* Talks to the Android ground station for telemetry.
* Vue, TypeScript, Node, and GraphQL.
    `,
    imageKey: 'flightplan.png',
    tags: ['Vue.js', 'TypeScript', 'GraphQL', 'Node.js', 'Android', 'AWS'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-4',
    cardClass: 'card',
    thumbWidth: 700,
    thumbHeight: 400,
  },
  {
    id: 'laanc',
    title: 'LAANC Map Layers',
    description: 'Generating complex maps and layers from PostGIS GeoJSON.',
    lightboxDetails: `
# LAANC Map Layers

Maps for low-altitude drone authorization (LAANC). The shapes come out of PostGIS as GeoJSON.

* Queries FAA airspace polygons.
* Turns that database output into map layers in the browser.
* PHP on the back end for the compliance checks.
    `,
    imageKey: 'laanc.png',
    tags: ['PostGIS', 'Python', 'SQL', 'AWS', 'TypeScript'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-4',
    cardClass: 'card card-laanc',
  },
  {
    id: 'shopify',
    title: 'NextJS Shopify Storefront React App',
    description:
      'Pull in Shopify API Storefront data and display it with React. Uses Next.js for server side component and rendering functionality.',
    lightboxDetails: `
# Next.js Shopify Storefront

A storefront that reads Shopify through the Storefront GraphQL API and renders it in React.

* Next.js renders on the server, so the first load is fast and search engines can read the page.
* Cart, inventory, and the handoff into Shopify checkout.
* The shopping UI is React.
    `,
    imageKey: 'shopify.png',
    lightboxImageKey: 'shopify-2.png',
    tags: ['React.js', 'Next.js', 'GraphQL', 'Browsers'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-4',
    cardClass: 'card',
    ctaUrl: 'https://github.com/huement/shopify-react-demo',
    ctaText: 'Goto Repository',
  },
  {
    id: 'sites',
    title: 'Drone App Project',
    description: 'Asset and site management interface.',
    lightboxDetails: `
# App Sites View

Where a drone job gets filed under a real place: the site, the flights, the photos, the hardware.

* Records are grouped by GPS site.
* Vue and TypeScript, talking to GraphQL.
* A history of what changed, for the client and for compliance.
    `,
    imageKey: 'sites.png',
    tags: ['Vue.js', 'TypeScript', 'GraphQL', 'Node.js', 'AWS'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-4',
    cardClass: 'card',
    thumbWidth: 700,
    thumbHeight: 400,
  },
  {
    id: 'image',
    title: 'Flight Imagery',
    description: 'Drone capture and image workflow.',
    lightboxDetails: `
# Flight Imagery Workflow

Gets aerial photos off the controller and keeps the location data with them.

* Photos sync up from the ground station in the background.
* EXIF, GPS, and the flight data stay attached to each shot.
* A Vue viewer for zooming in and tagging a photo on the map.
    `,
    imageKey: 'image.png',
    tags: ['Vue.js', 'TypeScript', 'Android', 'GraphQL', 'AWS'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-4',
    cardClass: 'card',
  },
  {
    id: 'freshlime1',
    title: 'FreshLime',
    description: 'Hybrid mobile applications; ReactJS since its earliest days.',
    lightboxDetails: `
# FreshLime Mobile Suite

Hybrid phone apps for a B2B tool. This was early React.

* Web and mobile screens in early **React.js** and AngularJS.
* Django and Python APIs, AWS, and a **QuickBooks** sync.
* Tools for Google reviews, customer feedback, and tracking service jobs.
    `,
    imageKey: 'freshlime1.png',
    tags: ['React.js', 'Python', 'Django', 'AngularJS', 'AWS'],
    gridClass: 'col-span-1 md:col-span-1 lg:col-span-4',
    cardClass: 'card',
  },
];

// ---------------------------------------------------------------------------
// Timeline (career as code)
// ---------------------------------------------------------------------------
export interface TimelineItem {
  filename: string;
  language: string;
  era: string;
  company: string;
  role: string;
  badge: string;
  code: string;
}

export const timeline: TimelineItem[] = [
  {
    filename: 'JewelML.py',
    language: 'python',
    era: '2026 – PRESENT',
    company: 'Jewel ML',
    role: 'ML Contractor',
    badge: 'AI / 3D',
    code: `class JewelML(Contractor):
    duration = "2026 - PRESENT"
    stack = ["Python", "PyTorch", "TensorFlow", "Hunyuan3D"]
    role = "ML Contractor"  # personalization models + 3D product gen

    def train_rankers(self, catalog: Tensor) -> Ranking:
        embeddings = torch.nn.functional.normalize(catalog)
        scores = tf.keras.models.load("ltr").predict(embeddings)
        return Ranking(scores, device=self.mps_or_cuda())

    def generate_3d_outfit(self, front: Image, back: Image) -> GLB:
        plates = flux_kontext.ghost_v2(front, back)  # empty product shots
        hull = hunyuan3d_2mv.reconstruct(plates)     # keep the hull
        seated = sdf_fit(hull, clearance_mm=4)
        return cylindrical_bake(seated, plates)
`,
  },
  {
    filename: 'Botlink.ts',
    language: 'javascript',
    era: '2021 – 2025',
    company: 'Botlink',
    role: 'Senior Full-Stack',
    badge: 'DRONES / NAVY',
    code: `class Botlink extends Developer {
  duration = "2021 - 2025";
  stack = ["Vue.js", "GraphQL", "Node.js", "TS"];
  role = "Senior"; // mentored & assisted junior devs

  async onInit() {
    const photos = await this.captureDroneFlightplan(); // Android upload
    const results = await this.mapResults(photos);
    await this.mentorJuniorDevelopers();
    return results;
  }

  async secureContractWork() {
    await this.buildLocalBatteryControllers();
    await this.integrateNavyShipScheduling();
    return "Mission Successful";
  }
}`,
  },
  {
    filename: 'Myriad.php',
    language: 'php',
    era: '2016 – 2020',
    company: 'Myriad Mobile',
    role: 'Full-Stack Agency',
    badge: 'WEB / AGTECH',
    code: `namespace Experience;

class MyriadMobile extends Agency {
    const YEARS = "2016 - 2020";
    use Jira, Scrum;

    public function handleAgTech() {
        return Bushel::ag()->finance([
            'stack' => ['WordPress', 'NodeJS', 'Docker']
        ]);
    }

    public function buildCustomerSites() {
        return Myriad::client()->deploy([
            'stack' => ['Laravel', 'React', 'Next.js', 'WordPress']
        ]);
    }
}`,
  },
  {
    filename: 'RealTruck.sql',
    language: 'sql',
    era: '2014 – 2016',
    company: 'RealTruck',
    role: 'UI & Modernization',
    badge: 'E-COMMERCE',
    code: `/* High-Volume E-Commerce Platform · Legacy Modernization & Mobile Overhaul */
WITH ModernizationMetrics AS (
    SELECT
        stack = 'PHP/MSSQL · Mobile-First UI · Asset Pipelines',
        duration = '2014 - 2016',
        AVG(page_load_ms) AS fast_load_time,
        SUM(cart_conversions) AS recovered_revenue
    FROM ECommerceLegacy
    WHERE platform = 'RealTruck.com'
)
SELECT
    m.stack,
    c.responsive_mobile_templates,
    c.overhauled_build_pipelines,
    s.hourly_revenue,
    a.reduced_abandonment_rate
FROM ModernizationMetrics m
JOIN SalesData s ON s.company = m.company_name
JOIN CartAbandonment a ON a.company = m.company_name
WHERE s.hourly_revenue > 5000 AND s.annual_revenue > 10000000;`,
  },
  {
    filename: 'FreshLime.py',
    language: 'python',
    era: '2013 – 2015',
    company: 'FreshLime',
    role: 'Solo Frontend',
    badge: 'EARLY REACT',
    code: `class FreshLime(Startup):
    duration = "2013 - 2015"
    stack = ["Python", "Django", "React.js", "AngularJS"]
    role = "Solo Frontend"  # mockups → Django REST UI

    def ship_responsive_views(self, mockups: Design) -> Pages:
        templates = django.template.loader.get_template(mockups)
        return self.bind_rest_api(templates)  # early React + AngularJS

    def wire_business_tools(self) -> Integrations:
        qb = quickbooks.sync(invoices=True)
        reviews = google_reviews.autorespond()  # email pipeline
        schedule = availability.dashboard()
        return Integrations(qb, reviews, schedule)
`,
  },
  {
    filename: 'UND.edu.txt',
    language: 'markdown',
    era: '2015',
    company: 'Univ. of North Dakota',
    role: 'B.S. Stats · B.A. Econ',
    badge: 'DEGREES',
    code: `# A Journey Begins · 2015
## University of North Dakota

### Degrees & Credentials
- **Bachelor of Science** | Statistics (Minor in Computer Science)
- **Bachelor of Arts** | Economics

### Key Coursework
- Data Structures & Algorithms
- Linear Algebra & Applied Mathematics
- Econometrics & Statistical Computing
- Game Theory & Probability Theory

### Academic Focus & Research
- **Predictive Modeling**: Applied computing software and algorithms to simulate market trends, asset pricing, and financial forecasts.
- **Empirical Problem Solving**: Combined data-driven statistical analysis with software logic to model complex decision frameworks and economic systems.`,
  },
];

// ---------------------------------------------------------------------------
// Hobbies (carousel)
// ---------------------------------------------------------------------------
export interface Hobby {
  title: string;
  imageKey: string;
  /** Optional gif in src/assets/imgs. The still (imageKey) loads first; this swaps in after the first scroll. */
  loadedGifKey?: string;
  /** Optional gif in src/assets/imgs. Shown in the lightbox when the image is clicked. The thumbnail stays the still. */
  lightboxGifKey?: string;
  /** Optional still in src/assets/imgs. Shown in the lightbox when the image is clicked. */
  loadedImageKey?: string;
  /** Optional: filename in public/videos/ (e.g. "demo.mp4") to play in lightbox modal */
  videoKey?: string;
  /** Optional: link to repo or project (e.g. GitHub) */
  href?: string;
  description: string | string[];
}

export const hobbies: Hobby[] = [
  {
    title: 'RPG Game',
    imageKey: 'arcanum.jpg',
    loadedGifKey: 'arcanum.gif',
    videoKey: 'shard-rain.mp4',
    href: 'https://huement.itch.io/shards-of-arcanum',
    description: [
      'This is my latest game. Its on itch.io, titled "Shards of Arcanum".',
      'Its a 3d horror RPG. You can play it here: https://huement.itch.io/shards-of-arcanum',
      'Download the source code on Github at https://github.com/huement/cotu',
    ],
  },
  {
    title: 'Godot',
    imageKey: 'godot.jpg',
    videoKey: 'shooter-preview.mp4',
    description: [
      'Classic 2D shooter in Godot: GDScript, movement, shooting, and screen wrap.',
      'Rapid-fire bullets, spread patterns, and Asteroids-style gameplay.',
      'One of my first projects in Godot, and a fun way to learn the engine.',
      'I included to showcase how quickly I learn new technologies and languages.',
    ],
  },
  {
    title: 'Arduino Coding',
    imageKey: 'lcd-setup.jpg',
    loadedImageKey: 'lcd.jpg',
    href: 'https://github.com/huement/Mac-LCDLED',
    description:
      "Checkout this cool Arduino LCD setup I built a while back. It displays system stats and is a fun project to play with. It's on Github at https://github.com/huement/Mac-LCDLED . It requires a Python script to pull the stats, which is also included and is geared towards AMD GPUs.",
  },
  {
    title: 'Music Visualizer (ViveWorld)',
    imageKey: 'vizualizer.png',
    loadedGifKey: 'vizualizer.gif',
    videoKey: 'vizualizer.mp4',
    description: [
      "Music Visuals are something I can not get enough of. I have contributed to a few different VJ's sets.",
      'I currently have an upcoming project coming out on HTC Viveworld showcasing a three.js based music experience.',
      'Using Javascript/Typescript to present information is one area where I consider myself to be an expert.',
    ],
  },
  {
    title: 'Dashboards',
    imageKey: 'uv-promo.png',
    lightboxGifKey: 'uv-promo.gif',
    href: 'https://github.com/johnny13/uv-dashboard-kit',
    description: [
      'One of the more niche projects I created, a Cyberpunk themed dashboard UI Kit. It features loads of custom components and UI elements, and offers a fancy futuristic user experience. ',
      'It has graphs, charts, tables, a notes app, and plent of other features. The free version is on Github.',
      'It uses Bootstrap, which has falled out of favor, but I included it to highlight how long I have been in the industry.',
    ],
  },
  {
    title: 'Hackintosh Build',
    imageKey: 'hackintosh.png',
    loadedImageKey: 'hackintosh-oc.png',
    description: [
      'Latest OpenCore config and macOS Sonoma on custom hardware.',
      'Custom Hardware:Liquid Cooled GPU & CPU makes this beyond a simple hackintosh.',
      'Ive been involved in the OSX86 scene for years, all the way back to getting iMessage to work on Snow Leopard.',
    ],
  },
  {
    title: 'WatchWhatYouSay',
    imageKey: 'WatchWhatYouSay.jpg',
    description: [
      'Vector Artwork Wallpaper I created a while back. I use it as my desktop background. I think its fun.',
      'Vector Graphics have always been a passion of mine, and I love to create them in my free time.',
      'All the artwork on this site, on my blog, and on my YouTube channel is all created by me.',
    ],
  },
  {
    title: 'Paco',
    imageKey: 'paco.png',
    videoKey: 'paco.mp4',
    description: [
      'This little guy has been by my side for many years. He is my best friend and is often at my feet or watching me from the bed while I work.',
      'In the winter he wears a cute little parka and loves to run around in the snow.',
      'He is a very good boy, and I love him very much.',
    ],
  },

  {
    title: 'The End',
    imageKey: 'the-end.png',
    description: [
      'Thanks For Watching!',
      'Outside of the contact me summary section, I tried my best to convey who I am and what I can do.',
      'I hope you enjoyed my portfolio, and I hope you consider me for your next project.',
    ],
  },
];

// ---------------------------------------------------------------------------
// Socials (Digital Frontier)
// ---------------------------------------------------------------------------
export interface Social {
  icon: string;
  iconColorClass: string;
  title: string;
  description: string;
  buttonText: string;
  href: string;
}

export const socials: Social[] = [
  {
    icon: 'bxl-linkedin',
    iconColorClass: 'text-blue-500',
    title: 'LinkedIn',
    description:
      'Work history and the people I know. This is the place to connect.',
    buttonText: 'LinkedIn Connect',
    href: 'https://www.linkedin.com/in/derekscott13/',
  },
  {
    icon: 'bxl-youtube',
    iconColorClass: 'text-red-500',
    title: 'YouTube',
    description:
      'Videos on new stacks, tearing down hardware, and coding live.',
    buttonText: 'Watch Now',
    href: 'https://www.youtube.com/@barebonescode',
  },
  {
    icon: 'bxl-twitter',
    iconColorClass: 'text-sky-400',
    title: 'X.com',
    description: 'Short posts about whatever is going on in the industry.',
    buttonText: 'Follow Me',
    href: 'https://x.com/huement',
  },
  {
    icon: 'bxs-news',
    iconColorClass: 'text-amber-400',
    title: 'The Blog',
    description:
      'Longer posts on software, internet culture, and where the tools are headed.',
    buttonText: 'Visit Blog',
    href: 'https://huement.com/blog',
  },
  {
    icon: 'bxl-github',
    iconColorClass: 'text-purple-400',
    title: 'GitHub',
    description:
      'Code and open source. RepRasp, Count-S3, MMCV, and the rest of it.',
    buttonText: 'View Profile',
    href: 'https://github.com/johnny13',
  },
  {
    icon: 'bxl-codepen',
    iconColorClass: 'text-emerald-400',
    title: 'CodePen',
    description:
      'Small front-end experiments. CSS, SVG, and whatever else I was trying.',
    buttonText: 'View Pens',
    href: 'https://codepen.io/johnny13',
  },
];

// ---------------------------------------------------------------------------
// Hero (optional, can be in portfolio or separate)
// ---------------------------------------------------------------------------
export interface HeroData {
  name: string;
  tagline: string;
  intro: string;
  ctaWork: string;
  ctaContact: string;
}

export const heroData: HeroData = {
  name: 'Derek Scott',
  tagline: 'Developer Extraordinaire',
  intro:
    "Thanks for checking out my portfolio! I'm a seasoned (10+ years) full-stack developer, with an emphasis on Frontend and Geolocation backend services. I've worked on projects from U.S. Navy contract work to startups and e-commerce. When I'm not on a client job I blog and run a YouTube channel where I share my knowledge and experiences with the world.",
  ctaWork: 'Explore Work',
  ctaContact: 'Initialize Contact',
};

// ---------------------------------------------------------------------------
// Key Technologies
// ---------------------------------------------------------------------------
export interface KeyTechnology {
  name: string;
  description: string;
  /** Boxicons class (`bxl-*` / `bxs-*`) when that font already ships the mark. */
  icon?: string;
  /** Simple Icons path (24×24) for brands Boxicons does not include. */
  iconPath?: string;
  /** Brand color, lightened when the official mark is near-black on this page. */
  color: string;
  years: number;
}

export const keyTechnologies: KeyTechnology[] = [
  {
    name: 'PHP',
    description:
      'Primary backend language for more than a decade, from RealTruck’s storefront through Laravel apps and government-cloud services.',
    icon: 'bxl-php',
    color: '#777BB4',
    years: 10,
  },
  {
    name: 'Laravel',
    description:
      'The PHP framework I ship with now. huement.com runs Laravel 12 with Livewire, on Forge, from schema to production.',
    iconPath: techIconPaths.laravel,
    color: '#FF2D20',
    years: 7,
  },
  {
    name: 'AWS',
    description:
      'Cloud hosting and storage on product and client work. FreshLime’s APIs ran there, and S3 shows up again in tools like Count-S3.',
    icon: 'bxl-aws',
    color: '#FF9900',
    years: 6,
  },
  {
    name: 'SCSS',
    description:
      'The stylesheet syntax I write most days: variables, nesting, and tokens that keep a large UI from drifting apart.',
    icon: 'bxl-sass',
    color: '#CF649A',
    years: 9,
  },
  {
    name: 'CSS',
    description:
      'Layout, motion, and responsive systems. I treat this as a design tool, and it is under every interface I have shipped.',
    icon: 'bxl-css3',
    color: '#1572B6',
    years: 10,
  },
  {
    name: 'Tailwind',
    description:
      'Utility CSS for new interfaces. This site and TrendForge are both Tailwind.',
    icon: 'bxl-tailwind-css',
    color: '#06B6D4',
    years: 4,
  },
  {
    name: 'Browsers',
    description:
      'Where the interfaces actually run. I develop in Chrome and check Firefox, Safari, and Edge so layout and behavior hold up outside one engine.',
    icon: 'bxl-chrome',
    color: '#4285F4',
    years: 10,
  },
  {
    name: 'Svelte',
    description:
      'Newer in the kit. I reach for it on small reactive interfaces where a heavier component runtime is unnecessary weight.',
    iconPath: techIconPaths.svelte,
    color: '#FF3E00',
    years: 3,
  },
  {
    name: 'LESS',
    description:
      'Stylesheet language from the RealTruck-era asset pipelines, and still familiar when a legacy build has not moved to Sass, CSS in JS or something else.',
    icon: 'bxl-less',
    color: '#6B9BD1',
    years: 4,
  },
  {
    name: 'Stylus',
    description:
      'Occasional preprocessor on older front-end builds. I can read and extend it; it is not the daily default.',
    iconPath: techIconPaths.stylus,
    color: '#E8E8E8',
    years: 4,
  },
  {
    name: 'SQL',
    description:
      'The query layer under almost every app I have owned: reporting, migrations, and data models that have to stay honest.',
    icon: 'bxs-data',
    color: '#38BDF8',
    years: 9,
  },
  {
    name: 'MySQL',
    description:
      'Relational store for earlier product and client sites, including the WordPress properties I maintained at Myriad.',
    iconPath: techIconPaths.mysql,
    color: '#4479A1',
    years: 9,
  },
  {
    name: 'GraphQL',
    description:
      'API layer at Botlink and Packet Digital. Typed schemas in front of PostGIS, Prisma, and Node for the flight tools.',
    icon: 'bxl-graphql',
    color: '#E10098',
    years: 4,
  },
  {
    name: 'MSSQL',
    description:
      'Microsoft SQL Server in shops that already standardized on it. Solid with schema and queries; less of the day-to-day now.',
    iconPath: techIconPaths.mssql,
    color: '#CC2927',
    years: 4,
  },
  {
    name: 'PostgreSQL',
    description:
      'Primary database on newer work, including huement.com on DigitalOcean and services that outgrew MySQL.',
    icon: 'bxl-postgresql',
    color: '#4169E1',
    years: 5,
  },
  {
    name: 'PostGIS',
    description:
      'Geospatial queries for the Navy and drone work at Botlink: coordinates, coverage areas, and mapped detections.',
    icon: 'bxs-map',
    color: '#7DCEA0',
    years: 5,
  },
  {
    name: 'MariaDB',
    description:
      'MySQL-compatible server I have run on smaller deployments and client hosting when Postgres was not the requirement.',
    iconPath: techIconPaths.mariadb,
    color: '#C0765A',
    years: 5,
  },
  {
    name: 'SQLite',
    description:
      'Local and embedded databases for tools, prototypes, and on-device storage that does not need its own server.',
    iconPath: techIconPaths.sqlite,
    color: '#6CB4EE',
    years: 6,
  },
  {
    name: 'Python',
    description:
      'From a statistics degree into scripting and glue code. Sits with TypeScript and PHP as a language I actually use.',
    icon: 'bxl-python',
    color: '#3776AB',
    years: 6,
  },
  {
    name: 'Go',
    description:
      'Used at Packet Digital and on my own projects. Small services and tools where a single binary is the point.',
    icon: 'bxl-go-lang',
    color: '#00ADD8',
    years: 3,
  },
  {
    name: 'Django',
    description:
      'Python web framework for structured apps and admin-heavy tools. Secondary to the PHP and Node work, but not rusty.',
    icon: 'bxl-django',
    color: '#44B78B',
    years: 4,
  },
  {
    name: 'Claude',
    description:
      'The model I use when I am writing, reviewing code, or talking through a design.',
    iconPath: techIconPaths.claude,
    color: '#D97757',
    years: 2,
  },
  {
    name: 'Hugging Face',
    description:
      'Where I pull models for TrendForge and the other experiments. Inference and weights, not training a foundation model.',
    iconPath: techIconPaths.huggingface,
    color: '#FFD21E',
    years: 3,
  },
  {
    name: 'JavaScript',
    description:
      'The language under the front ends: interactions, build tooling, and the bridge into the TypeScript codebases.',
    icon: 'bxl-javascript',
    color: '#F7DF1E',
    years: 10,
  },
  {
    name: 'TypeScript',
    description:
      'Default for new work since Botlink. Flight plans, hardware state, and APIs typed so bad coordinates fail at compile time.',
    icon: 'bxl-typescript',
    color: '#3178C6',
    years: 6,
  },
  {
    name: 'Vue.js',
    description:
      'UI framework for the Navy scheduling tools and the Polli Flight interfaces at Packet Digital and Botlink.',
    icon: 'bxl-vuejs',
    color: '#4FC08D',
    years: 5,
  },
  {
    name: 'React.js',
    description:
      'Customer-facing apps at Myriad Mobile and Bushel, and the component model I still use for interactive product UI.',
    icon: 'bxl-react',
    color: '#61DAFB',
    years: 7,
  },
  {
    name: 'Three.js',
    description:
      'Browser 3D. Shop3D spins the garment models, and the ViveWorld visualizer is a Three.js scene.',
    iconPath: techIconPaths.threedotjs,
    color: '#FFFFFF',
    years: 4,
  },
  {
    name: 'Next.js',
    description:
      'React framework for sites that need routing and a real rendering strategy instead of a single-page bundle.',
    iconPath: techIconPaths.nextdotjs,
    color: '#FFFFFF',
    years: 4,
  },
  {
    name: 'Node.js',
    description:
      'Runtime that tied Botlink’s GraphQL, Prisma, and PostGIS services together, and the one I use for tooling.',
    icon: 'bxl-nodejs',
    color: '#339933',
    years: 6,
  },
  {
    name: 'AngularJS',
    description:
      'I started with AngularJS in 2013. It was the 1.x apps at FreshLime and used until the 2.x apps were released in 2016, Ive used the more modern stack on a few client apps since then.',
    icon: 'bxl-angular',
    color: '#DD0031',
    years: 5,
  },
  {
    name: 'Ionic',
    description:
      'Hybrid mobile UI on top of web tech, in the same family as the Cordova and Capacitor apps I have published. Used for FreshLime, and some client apps since then.',
    iconPath: techIconPaths.ionic,
    color: '#3880FF',
    years: 3,
  },
  {
    name: 'Capacitor',
    description:
      'The newer shell for wrapping a web app as an Android or iOS binary. Newer on my timeline than Cordova. Used heavily at Botlink / Packet Digital.',
    iconPath: techIconPaths.capacitor,
    color: '#119EFF',
    years: 6,
  },
  {
    name: 'Android',
    description:
      'Hybrid and Java apps published to Google Play, including drone control at Botlink and my own game, Luma Shapes.',
    icon: 'bxl-android',
    color: '#3DDC84',
    years: 6,
  },
  {
    name: 'iOS',
    description:
      'The other half of those store releases. Same product goals, Apple signing, and App Store shipping beside Android.',
    icon: 'bxl-apple',
    color: '#F5F5F7',
    years: 6,
  },
  {
    name: 'Java',
    description:
      'Android and the DJI SDK wrapper at Botlink: the native side when TypeScript could not talk to the aircraft directly.',
    icon: 'bxl-java',
    color: '#E76F00',
    years: 5,
  },
  {
    name: 'Swift',
    description:
      'Enough iOS-native work to ship and maintain beside the hybrid apps. Not my primary language, and not foreign.',
    iconPath: techIconPaths.swift,
    color: '#F05138',
    years: 3,
  },
];