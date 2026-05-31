import { z } from "zod";

export const HOME_PAGE_SLUG = "home";

export const homeStatSchema = z.object({
  value: z.string().min(1).max(40),
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(500),
});

export const homeOfficeSchema = z.object({
  name: z.string().min(1).max(120),
  address: z.string().min(1).max(300),
});

export const homePageContentSchema = z.object({
  heroEyebrow: z.string().min(1).max(120),
  heroTitle: z.string().min(1).max(120),
  heroHighlight: z.string().min(1).max(120),
  heroBody: z.string().min(1).max(3000),
  whyBody: z.string().min(1).max(4000),
  stats: z.array(homeStatSchema).min(1).max(8),
  employersEyebrow: z.string().min(1).max(120),
  employersTitle: z.string().min(1).max(200),
  employersBody: z.string().min(1).max(2000),
  employersCtaLabel: z.string().min(1).max(80),
  employersBadge: z.string().min(1).max(120),
  jobsEyebrow: z.string().min(1).max(120),
  jobsTitle: z.string().min(1).max(200),
  jobsBody: z.string().min(1).max(2000),
  jobsCtaLabel: z.string().min(1).max(80),
  skillsEyebrow: z.string().min(1).max(120),
  skillsTitle: z.string().min(1).max(200),
  skillsSubtitle: z.string().min(1).max(200),
  skillsBody: z.string().min(1).max(2000),
  skillsCtaLabel: z.string().min(1).max(80),
  clientsEyebrow: z.string().min(1).max(120),
  clientsTitle: z.string().min(1).max(200),
  clientsSubtitle: z.string().min(1).max(300),
  reviewsEyebrow: z.string().min(1).max(120),
  reviewsTitle: z.string().min(1).max(200),
  reviewsSubtitle: z.string().min(1).max(500),
  testimonialQuote: z.string().min(1).max(1000),
  testimonialAuthor: z.string().min(1).max(120),
  testimonialCompany: z.string().min(1).max(200),
  contactTitle: z.string().min(1).max(200),
  contactBody: z.string().min(1).max(1000),
  offices: z.array(homeOfficeSchema).min(1).max(6),
  contactEmail: z.string().min(1).max(200),
  contactPhone: z.string().min(1).max(40),
  blogEyebrow: z.string().min(1).max(200),
  blogTitle: z.string().min(1).max(120),
});

export type HomePageContent = z.infer<typeof homePageContentSchema>;
export type HomeStat = z.infer<typeof homeStatSchema>;
export type HomeOffice = z.infer<typeof homeOfficeSchema>;

export const DEFAULT_HOME_PAGE_CONTENT: HomePageContent = {
  heroEyebrow: "More than just an agency",
  heroTitle: "Why Jobbersoft",
  heroHighlight: "for sustainable recruiting?",
  heroBody:
    "Jobbersoft is a recruitment company in New Jersey, USA that specializes in sourcing, screening, and providing job candidates to organizations that require them.",
  whyBody:
    "We work closely with businesses across different industries to understand their staffing needs and find the most suitable candidates for their roles. We also guide job seekers, helping them prepare for interviews and find relevant job opportunities. Recruitment companies in the USA typically have a team of recruiters who have expertise in different industries and can offer customized staffing solutions to meet the specific needs of their clients. They play an essential role in connecting job seekers with employers and helping businesses build a skilled workforce.",
  stats: [
    {
      value: "1500+",
      title: "Candidates",
      body: "Empowering jobseekers to secure their dream jobs through our comprehensive training and placement services.",
    },
    {
      value: "10+",
      title: "Courses",
      body: "Diverse training in 10+ courses showcasing our commitment to continuous learning and professional development.",
    },
    {
      value: "100%",
      title: "Success",
      body: "We deliver skilled professionals and effective training solutions that meet client needs, with proven success at our agency.",
    },
    {
      value: "24/7",
      title: "Realtime Support",
      body: "We offer real-time support to ensure a seamless and successful training and recruitment experience.",
    },
  ],
  employersEyebrow: "Get your team working right",
  employersTitle: "Need candidates for your company",
  employersBody:
    "We specialize in finding skilled and motivated candidates for your company. With our extensive network and resources, we can connect you with top-notch candidates who have the skills and experience to fit your company's unique needs.",
  employersCtaLabel: "Share your requirement",
  employersBadge: "Recruitment agency in the USA",
  jobsEyebrow: "Get your dream company here",
  jobsTitle: "Looking for job openings",
  jobsBody:
    "We are a leading job-providing company in the US, committed to connecting talented individuals with top-notch employers. Our mission is to help job seekers find their dream jobs while assisting employers in recruiting the best talent for their organizations.",
  jobsCtaLabel: "Apply now",
  skillsEyebrow: "Get your dream company here",
  skillsTitle: "Test your skills",
  skillsSubtitle: "Get direct offers",
  skillsBody:
    "Are you ready to take your skills to the next level? Test your abilities and get direct job offers with our unique platform. Our comprehensive skills assessment and matching system connect you with companies that value your expertise and are actively seeking individuals with your skill set. Don't wait — sign up today and showcase your skills to potential employers.",
  skillsCtaLabel: "Test skills now",
  clientsEyebrow: "We are there for you",
  clientsTitle: "Our top clients",
  clientsSubtitle: "Best recruitment agency in the USA",
  reviewsEyebrow: "Great reviews for our services",
  reviewsTitle: "Trusted by the biggest business names",
  reviewsSubtitle:
    "Our clients have consistently relied on our expertise and guidance. Here are some of their thoughts about our services.",
  testimonialQuote:
    "Delivered the best team for our project, showcasing their dedication to providing exceptional talent and meeting our specific requirements. Highly satisfied with their services.",
  testimonialAuthor: "James Herriot",
  testimonialCompany: "Ortho Clinical Diagnostics",
  contactTitle: "Need assistance",
  contactBody:
    "Please don't hesitate to reach out to us for any questions or concerns you may have about candidate recruitment or job placement. We're always here to help.",
  offices: [
    {
      name: "New Jersey Office",
      address: "371 Hoes Lane, #200,\nPiscataway, New Jersey, USA - 08854",
    },
    {
      name: "Canada Office",
      address: "5 Place Ville Marie Bureau 1400\nMontréal Quebec H3B 2G2, Canada",
    },
  ],
  contactEmail: "hello@jobbersoft.com",
  contactPhone: "+1-551-355-5230",
  blogEyebrow: "Keep up to date with Jobbersoft blog updates",
  blogTitle: "Latest blogs",
};

export function parseHomePageContentJson(json: string | null | undefined): HomePageContent {
  if (!json?.trim()) return DEFAULT_HOME_PAGE_CONTENT;
  try {
    const parsed = homePageContentSchema.safeParse(JSON.parse(json));
    return parsed.success ? parsed.data : DEFAULT_HOME_PAGE_CONTENT;
  } catch {
    return DEFAULT_HOME_PAGE_CONTENT;
  }
}
