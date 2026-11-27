/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  THE ONLY FILE YOU NEED TO EDIT.
 *
 *  Everything below is SAMPLE CONTENT written so the site looks finished.
 *  The companies are fictional and the numbers are illustrative.
 *  Replace each value with Farzana's real data, then set `isSample` to false
 *  (that also removes the small "Sample content" badge from the site).
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type ChartKind = "recovery" | "clusters" | "forecast" | "beforeAfter";

export type Project = {
  slug: string;
  title: string;
  client: string;
  year: string;
  category: string;
  summary: string;
  question: string;
  data: string;
  method: string;
  insight: string;
  impact: string;
  impactLabel: string;
  secondary: { value: string; label: string }[];
  tools: string[];
  chart: ChartKind;
  link?: string;
};

export type Role = {
  role: string;
  company: string;
  sector: string;
  start: string;
  end: string;
  outcomes: { value: string; text: string }[];
};

export const profile = {
  isSample: true,

  name: "Farzana Rehmat",
  firstName: "Farzana",
  lastName: "Rehmat",
  pronouns: "she/her",
  title: "Data Analyst",
  location: "Rawalpindi, Pakistan",
  timezone: "Asia/Karachi",
  timezoneLabel: "PKT · GMT+5",
  available: true,
  availability: "Open to data analyst roles",
  positioning: "I turn raw data into clear insights that support decisions.",
  intro:
    "Computer Science graduate (SZABIST) and data analyst. I clean and organise data with Excel, SQL and Python, explore it for patterns, and present the findings in Power BI dashboards and reports people can understand.",
  about:
    "I'm a Computer Science graduate who enjoys using technology to solve complex problems. I collect and clean data, explore it for trends and patterns, and present what I find in a clear, understandable way to support data-driven decision-making. A background in design and web helps me build dashboards and reports that are easy to read and use.",

  stats: [
    { value: 4, suffix: "", label: "Years of CS degree" },
    { value: 2, suffix: "", label: "Years in design & web" },
    { value: 3, suffix: "", label: "Month Data Science cert" },
    { value: 20, prefix: "", suffix: "+", decimals: 0, label: "Tools & skills" },
  ],

  domains: ["Data Analysis", "Data Visualization", "Machine Learning", "Web & UI Design"],

  toolkit: [
    {
      title: "SQL & Databases",
      blurb: "Writing SQL queries to retrieve, filter and manage data from databases.",
      tools: ["SQL", "MySQL", "Databases"],
      visual: "bars" as const,
    },
    {
      title: "Python & Data Science",
      blurb: "Data manipulation and analysis with Pandas and NumPy, plus statistical modelling.",
      tools: ["Python", "Pandas", "NumPy"],
      visual: "scatter" as const,
    },
    {
      title: "BI & Data Visualization",
      blurb: "Interactive dashboards and visual reports that make findings easy to understand.",
      tools: ["Power BI", "Excel", "Data Visualization"],
      visual: "line" as const,
    },
    {
      title: "Data Cleaning & EDA",
      blurb: "Cleaning, sorting and exploring data to find patterns, missing values and inconsistencies.",
      tools: ["Data Cleaning", "EDA", "Excel"],
      visual: "dist" as const,
    },
    {
      title: "AI & Machine Learning",
      blurb: "Machine learning, computer vision and NLP, from coursework to a deployed final-year project.",
      tools: ["Machine Learning", "TensorFlow", "PyTorch", "OpenCV", "spaCy"],
      visual: "dag" as const,
    },
    {
      title: "Design & Web",
      blurb: "Visual assets and responsive web layouts that follow brand guidelines and UX principles.",
      tools: ["Figma", "Canva", "Photoshop", "Illustrator", "HTML/CSS", "Bootstrap", "WordPress"],
      visual: "funnel" as const,
    },
  ],

  experience: [
    {
      role: "Junior Data Analyst",
      company: "Code Arena · Gilgit",
      sector: "Data analytics",
      start: "2026",
      end: "Sep 2026",
      outcomes: [
        { value: "BI", text: "interactive dashboards and visual reports built in Power BI" },
        { value: "SQL", text: "queries written to retrieve, filter and manage data from databases" },
        { value: "EDA", text: "to find patterns, missing values and inconsistencies with Pandas and NumPy" },
      ],
    },
    {
      role: "Graphic Designer",
      company: "Dev Ocean · Rawalpindi",
      sector: "Design & web",
      start: "2024",
      end: "2025",
      outcomes: [
        { value: "UI", text: "visual assets and responsive web layouts aligned with brand guidelines" },
        { value: "UX", text: "user-centred design applied to improve usability and engagement" },
        { value: "AI", text: "AI-assisted design tools used to streamline workflows" },
      ],
    },
  ] satisfies Role[],

  projects: [
    {
      slug: "chart-descriptor",
      title: "Chart Descriptor: charts described in words",
      client: "Final Year Project · SZABIST",
      year: "2022–23",
      category: "Accessibility · ML & NLP",
      summary: "A web app that automatically describes charts from images for visually impaired users.",
      question: "How can visually impaired people understand the information inside a chart image on their own?",
      data: "Uploaded chart images, processed to extract their key visual patterns and data trends.",
      method:
        "OpenCV for image processing, machine learning models built with TensorFlow or PyTorch, and spaCy for natural language generation. HTML, CSS and JavaScript frontend, Python and Flask backend, deployed with Docker.",
      insight:
        "Structured analysis of a chart's visual patterns and trends can be turned into clear, concise text that explains the chart without needing to see it.",
      impact: "FYP",
      impactLabel: "final-year project · BS Computer Science",
      secondary: [
        { value: "Flask", label: "Python backend" },
        { value: "Docker", label: "portable deployment" },
      ],
      tools: ["Python", "Flask", "TensorFlow", "PyTorch", "OpenCV", "spaCy", "Docker"],
      chart: "clusters",
    },
  ] satisfies Project[],

  contact: {
    email: "farzanarehmat12@gmail.com",
    linkedin: "https://www.linkedin.com/in/farzana-rehmat",
    github: "https://github.com/farzanarehmat",
    kaggle: "https://www.kaggle.com/farzanarehmat",
    calendly: "https://calendly.com/farzanarehmat/intro",
    resume: "/Farzana-Rehmat-CV.pdf", // e.g. "/resume.pdf" (put the file in /public). Empty hides the résumé buttons.
  },

  siteUrl: "https://farzanarehmat.com",
};

export type Profile = typeof profile;
