export type Category = "ai" | "iot" | "game" | "systems";

export const categories: { id: Category | "all"; label: string }[] = [
  { id: "all", label: "ALL" },
  { id: "ai", label: "AI & LLM" },
  { id: "iot", label: "IIoT & HARDWARE" },
  { id: "game", label: "GAME DEV & SHADERS" },
  { id: "systems", label: "SYSTEMS & TOOLS" },
];

export const categoryLabel: Record<Category, string> = {
  ai: "AI & LLM",
  iot: "IIoT & HARDWARE",
  game: "GAME DEV",
  systems: "SYSTEMS",
};

export type Project = {
  id: string;
  title: string;
  category: Category;
  tier: "flagship" | "compact";
  period: string;
  status?: "LIVE" | "ONGOING" | "SHIPPED" | "PROTOTYPE";
  /** Who built it, when it isn't a solo project. */
  team?: string;
  /** No public source — shown with a PRIVATE tag and no source button. */
  private?: boolean;
  badge?: string;
  summary: string;
  stack: string[];
  repo?: string;
  repoLabel?: string;
  demo?: string;
  video?: string;
  caseStudy?: {
    overview: string;
    architecture: string[];
    features: string[];
    /** Owner's own contribution on team projects. */
    myPart?: string[];
    note?: string;
    images?: { src: string; alt: string }[];
  };
};

export const projects: Project[] = [
  {
    id: "cravix",
    title: "Cravix",
    category: "ai",
    tier: "flagship",
    period: "May 2026",
    status: "LIVE",
    badge: "AMD SLINGSHOT · 3RD",
    summary: "AI recipe optimizer: enter any craving and Gemini returns a healthier version shaped by your goals, constraints and taste preferences.",
    stack: ["Next.js 15", "TypeScript", "Gemini 2.0 Flash", "Tailwind CSS", "shadcn/ui"],
    repo: "https://github.com/Stormn13/Cravix",
    demo: "https://cravix-blush.vercel.app",
    caseStudy: {
      overview:
        "Cravix turns a dish you're craving into a healthier version of itself instead of telling you to eat something else. It won 3rd place at the AMD Slingshot Ideathon, judged on product vision, real-world AI integration and UI polish.",
      architecture: [
        "Next.js 15 App Router app written in TypeScript, styled with Tailwind CSS and shadcn/ui.",
        "Gemini 2.0 Flash via @google/genai generates goals, constraints and the transformed recipe.",
        "Saved recipes live in localStorage, with no account or database needed.",
        "Deployed on Vercel; a Dockerfile is included for self-hosting.",
      ],
      features: [
        "Gemini-generated goals and constraints for each dish.",
        "Taste / healthiness / convenience sliders that reshape the recipe.",
        "Ingredient swaps, “power additions”, gamified metrics and a shopping list.",
        "Saved favourites.",
        "Stays usable during Gemini overloads: automatic retries on HTTP 503/429 and a mock-data fallback when every model fails.",
      ],
      images: [{ src: "/case/cravix/screen.webp", alt: "Cravix live app: the “What are you craving?” prompt" }],
    },
  },
  {
    id: "eazapply",
    title: "EazApply",
    category: "ai",
    tier: "flagship",
    period: "2026",
    status: "LIVE",
    summary: "Turns one job URL plus your résumé PDFs into a tailored, LaTeX-typeset résumé grounded only in your own facts, via a self-revising LangGraph pipeline.",
    stack: ["Python", "LangGraph", "FastAPI", "React (Vite)", "TypeScript", "Gemini 2.5 Flash / LLM7", "LaTeX"],
    repo: "https://github.com/Stormn13/eazapply",
    demo: "https://eazapply.vercel.app",
    video: "https://www.youtube.com/watch?v=4bEn4I3vJm8",
    caseStudy: {
      overview:
        "EazApply takes a job posting URL and the candidate's own résumé PDFs, drafts a tailored résumé that uses only facts from those PDFs, scores the draft against the role, revises it, and typesets the best draft as a PDF.",
      architecture: [
        "Six-node LangGraph pipeline: scrape posting → extract requirements → parse PDFs → draft → evaluate → LaTeX output.",
        "FastAPI backend deployed as a single Vercel function; the server stores nothing and the browser drives the loop.",
        "Vite + React frontend; a CLI runner exposes the same graph locally.",
        "LaTeX compiled via a remote latex-on-http service or local pdflatex.",
      ],
      features: [
        "LLM evaluation loop that stops at 9.5/10, a gain under 0.1, a regression, or 5 drafts, and keeps the best draft.",
        "Automatic repair of failed pdflatex builds (up to 2 attempts).",
        "Bring-your-own API key (X-LLM-Key header).",
        "SSRF-safe URL fetcher, rate limits and unit tests.",
      ],
      note: "The “ATS-style” score is an LLM estimate, not a real employer's ATS score. The README says so too.",
      images: [{ src: "/case/eazapply/screen.webp", alt: "EazApply live app: job URL and AI provider settings panels" }],
    },
  },
  {
    id: "argus",
    title: "Argus",
    category: "ai",
    tier: "flagship",
    period: "Oct 2026",
    status: "LIVE",
    team: "Team project",
    private: true,
    summary: "Serverless urban flood-risk API that ranks 10 Delhi waterlogging points by flood probability and flags open manholes within 50 m.",
    stack: ["Python", "AWS SAM", "Lambda", "API Gateway", "DynamoDB", "S3", "TypeScript", "MapLibre", "pytest"],
    demo: "https://demo.d1ygq6l84twsei.amplifyapp.com/",
    caseStudy: {
      overview: "Argus is an urban flood-risk and road-hazard tool for Delhi: it scores known waterlogging points by flood probability and warns about open manholes nearby.",
      architecture: [
        "Python Lambda handlers behind API Gateway, with DynamoDB and S3 for data.",
        "Infrastructure defined with AWS SAM and deployed via CloudFormation.",
        "TypeScript + MapLibre map frontend.",
      ],
      features: [
        "Ranks 10 Delhi waterlogging points by flood probability.",
        "Flags open manholes within 50 m of a point.",
        "39 passing unit tests on the scoring logic, including risk rising with rainfall at every point.",
        "Lint-clean SAM template.",
      ],
      note: "Source lives in a private team repository.",
    },
  },
  {
    id: "kelp",
    title: "Kelp",
    category: "ai",
    tier: "flagship",
    period: "2026",
    status: "ONGOING",
    team: "Team project · contributor",
    summary: "Private, always-on AI assistant for chat, approval-gated work, scheduled tasks and spend caps. I built the landing page and the desktop app.",
    stack: ["React", "MUI", "Python (team)", "HTTP/SSE"],
    repo: "https://github.com/Anshieee/kelp",
    repoLabel: "TEAM REPO",
    caseStudy: {
      overview:
        "Kelp is a private, always-on assistant that keeps data local, chats, searches the web, answers from files, schedules jobs, and gates every consequential action behind a single-use approval with an audit log.",
      architecture: [
        "Team-built Python backend streaming over HTTP/SSE.",
        "React + MUI desktop app and a marketing landing page.",
        "Shared codebase kept stable by a suite of 1,045 passing tests (team effort).",
      ],
      features: [
        "Single-use, 10-minute approvals for consequential actions, with an audit log.",
        "Scheduled jobs and spend caps.",
        "Moving toward an animated desktop companion.",
      ],
      myPart: [
        "Landing page: scroll-linked 3D phone, concept film, copy cleanup.",
        "React + MUI desktop app scaffold.",
        "The Computer tab.",
        "Removed the dead demo mode.",
        "6 merged pull requests (Nov 2026).",
      ],
    },
  },
  {
    id: "banana-sense",
    title: "BananaSense AI",
    category: "ai",
    tier: "flagship",
    period: "Nov 2026",
    status: "LIVE",
    team: "Team of 2",
    summary: "Banana ripeness grader: a CNN sorts one photo into Green, Semi-ripe, Ripe or Overripe, and the API adds a shelf-life estimate. I built the backend, the frontend and the deployment.",
    stack: ["FastAPI", "Python", "NumPy", "React", "Vite", "Tailwind CSS", "TensorFlow/Keras (team)", "Vercel"],
    repo: "https://github.com/Stormn13/Banana-Sense-Ai",
    demo: "https://banana-sense-ai-ashen.vercel.app/",
    caseStudy: {
      overview:
        "BananaSense AI tells you when a banana is ready to eat from a single photo. A custom CNN grades it into one of four ripeness stages with a confidence score, and the API turns that grade into how many days it has left and what to do with it.",
      architecture: [
        "Custom CNN (128×128 input, 4 classes) trained in TensorFlow/Keras, 94.31% test accuracy; CNN, improved-CNN and MobileNetV2 variants were compared before the final pick.",
        "FastAPI backend: POST /api/predict takes an image and returns the class, confidence, shelf-life days and advice.",
        "TensorFlow exceeds Vercel's Python function size limit, so production runs the same CNN in plain NumPy from exported weights; the export script checks the NumPy forward pass against TensorFlow.",
        "React + Vite + Tailwind frontend and the API deployed as one Vercel project: two services on the same domain.",
      ],
      features: [
        "Four ripeness stages with a confidence score.",
        "Rule-based shelf-life estimate (7 / 4 / 2 / 0 days) with advice for each stage.",
        "Stateless prediction: uploaded photos are never written to disk.",
      ],
      myPart: [
        "FastAPI backend: routes, schemas, and the prediction, shelf-life and storage services.",
        "React frontend for the grading demo.",
        "Vercel deployment, including the NumPy inference path and weight-export script that let the model run without TensorFlow.",
        "Repo cleanup: untracked build artifacts and added missing server dependencies.",
      ],
      note: "Dataset preparation and model training were done by my teammate.",
      images: [{ src: "/case/banana-sense/screen.webp", alt: "BananaSense AI live app: photo drop zone and the four-stage ripeness scale" }],
    },
  },
  {
    id: "coffee-okf",
    title: "coffee-okf",
    category: "ai",
    tier: "compact",
    period: "Oct 2026",
    summary: "Knowledge-base Q&A with no embeddings or vector DB: Gemini picks 2 of 9 schema-validated tags and Python routes the question to the best of 11 Markdown files.",
    stack: ["Python", "LangGraph", "LangChain", "Gemini 2.5 Flash", "Pydantic"],
    repo: "https://github.com/Stormn13/coffee-okf",
  },
  {
    id: "afdsa",
    title: "AFDSA",
    category: "iot",
    tier: "flagship",
    period: "Mar 2026 – now",
    status: "ONGOING",
    team: "Team of 3",
    badge: "PATENT APPLICATION IN PROCESS",
    summary: "Autonomous Field Deployment Suitability Analyzer: a low-cost ESP32 rover that rates terrain Suitable / Marginal / Unsuitable for precision field equipment.",
    stack: ["ESP32", "C++", "FreeRTOS", "MPU-6050", "Sensor fusion"],
    repo: "https://github.com/Stormn13/AFDSA-Terrain-Analyzer",
    caseStudy: {
      overview:
        "AFDSA drives over a survey area and fuses vibration, tilt, temperature and humidity readings into a Deployment Suitability Score (DSS), so a team can tell whether a spot is fit for precision field equipment before they bring it in.",
      architecture: [
        "ESP32 controller on a wheeled chassis with motor drivers and an onboard display.",
        "MPU-6050 IMU plus environmental sensors feeding the suitability score.",
        "Two-rail power architecture separating motor and sensor supplies.",
        "Browser-based movement-control interface served from the ESP32.",
      ],
      features: [
        "Classified terrain correctly in 6 of 6 test nodes across concrete, gravel and soft soil.",
        "Cut motor-induced IMU noise by roughly 8× with the two-rail power design.",
        "Built with Miraan Vahie and Piyush Gupta.",
      ],
      note: "The public repo contains the Wi-Fi drive-control firmware; the sensing and scoring firmware is not yet published.",
      images: [
        { src: "/case/afdsa/robot-overview.jpg", alt: "Wide view of the AFDSA rover prototype and its mounted electronics" },
        { src: "/case/afdsa/robot-display.jpg", alt: "AFDSA rover with its onboard electronics and display" },
      ],
    },
  },
  {
    id: "co-monitor",
    title: "IoT CO Level Monitor",
    category: "iot",
    tier: "compact",
    period: "Jul 2025",
    team: "Team of 6",
    private: true,
    summary: "ESP32 + MQ-7 carbon-monoxide monitor with real-time calibration and an OLED readout; circuitry and firmware designed with a 6-member team.",
    stack: ["ESP32", "MQ-7", "OLED", "Arduino"],
  },
  {
    id: "scp-2949",
    title: "SCP-2949 Horror Project",
    category: "game",
    tier: "flagship",
    period: "Mar 2026 – now",
    status: "ONGOING",
    summary: "Solo-built 3D psychological horror game in Godot 4: movement physics, a custom TV-static shader and an enemy FSM that stalks or chases based on player visibility.",
    stack: ["Godot 4", "GDScript", "GLSL / GDShader"],
    repo: "https://github.com/Stormn13/veil-2949",
    repoLabel: "veil-2949",
    caseStudy: {
      overview: "A first-person containment-horror experience inspired by the SCP universe, built solo in Godot 4.",
      architecture: [
        "Godot 4.3 project on the GL Compatibility renderer.",
        "GDScript player controller and enemy scripts.",
        "Two custom shaders for the visual mood.",
        "Map built with Kenney and interior asset packs.",
      ],
      features: [
        "Movement physics for the first-person player.",
        "Custom “TV static” shader.",
        "Enemy finite state machine that switches between stalking and chasing based on whether the player can see it.",
      ],
    },
  },
  {
    id: "camera-fx",
    title: "Godot Camera FX Showcase",
    category: "game",
    tier: "flagship",
    period: "May 2026",
    status: "SHIPPED",
    summary: "Found-footage camcorder look in Godot 4.3: a canvas shader redraws adjustable static every frame, plus viewfinder, REC timer and clamped mouse-look.",
    stack: ["Godot 4.3", "GDScript", "Godot shading language"],
    repo: "https://github.com/Stormn13/godot-camera-fx-showcase",
    caseStudy: {
      overview: "A small showcase recreating the look of a found-footage camcorder with fullscreen post-processing.",
      architecture: [
        "Canvas shader drawn over the scene as a fullscreen layer.",
        "GDScript feeds the shader a fresh random seed every frame so the static never repeats.",
      ],
      features: [
        "Adjustable, per-frame static noise.",
        "Viewfinder overlay and recording timer.",
        "Mouse look clamped to ±90°.",
      ],
    },
  },
  {
    id: "just-divide",
    title: "Just Divide",
    category: "game",
    tier: "flagship",
    period: "2026",
    status: "LIVE",
    summary: "Drag-and-drop division puzzle for kids aged 7–12: tiles merge by dividing, chain reactions cascade, with undo, hints and three difficulty levels.",
    stack: ["React", "TypeScript", "dnd-kit", "useReducer"],
    repo: "https://github.com/Stormn13/just_divide",
    demo: "https://just-divide-one.vercel.app",
    caseStudy: {
      overview:
        "Drag the next tile onto a 4×4 board. Equal neighbours vanish; if the larger divides by the smaller, it becomes the quotient. The game ends when all 16 cells are full.",
      architecture: [
        "Game rules live in plain TypeScript with no React (resolveMove returns a new grid, points and removed tiles), so they can be read and tested on their own.",
        "One pure reducer owns all state; random tiles are generated in event handlers so the reducer stays StrictMode-safe.",
        "Whole UI drawn on a fixed 1440×1024 stage and scaled to fit, switching to a 1024×1440 portrait stage on tall screens.",
      ],
      features: [
        "Chain reactions: the surviving tile keeps merging with its own neighbours.",
        "Undo (last 10 moves), hints, KEEP/TRASH slots, three difficulty tile pools.",
        "Mouse and touch drag-and-drop, plus keyboard shortcuts.",
        "Best score saved in localStorage; pop and fade animations.",
      ],
      images: [{ src: "/case/just-divide/screen.webp", alt: "Just Divide live game: 4×4 board, tile queue, KEEP and TRASH slots" }],
    },
  },
  {
    id: "asm-runner",
    title: "asm-runner",
    category: "systems",
    tier: "compact",
    period: "Apr 2026",
    summary: "One command to compile, run and debug x86-64 assembly: a Bash CLI over GCC with a GDB debug mode, argument parsing and input validation.",
    stack: ["Bash", "GCC", "GDB", "x64 Assembly"],
    repo: "https://github.com/Stormn13/asm-runner",
  },
];
