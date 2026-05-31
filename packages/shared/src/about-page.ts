import { z } from "zod";

export const aboutPageHelpItemSchema = z.object({
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(2000),
});

export const aboutPageContentSchema = z.object({
  pageTitle: z.string().min(1).max(200),
  introMarkdown: z.string().min(1).max(12000),
  overviewTitle: z.string().min(1).max(200),
  overviewBody: z.string().min(1).max(4000),
  helpTitle: z.string().min(1).max(200),
  helpItems: z.array(aboutPageHelpItemSchema).min(1).max(8),
  clientsEyebrow: z.string().min(1).max(200),
  clientsTitle: z.string().min(1).max(200),
  clientsSubtitle: z.string().min(1).max(500),
});

export type AboutPageContent = z.infer<typeof aboutPageContentSchema>;
export type AboutPageHelpItem = z.infer<typeof aboutPageHelpItemSchema>;

export const ABOUT_PAGE_SLUG = "about-us";

export const CLIENT_LOGOS = [
  { name: "Amazon", src: "/companies/amazon.png" },
  { name: "Bank of America", src: "/companies/bank-of-america.png" },
  { name: "Capgemini", src: "/companies/capgemini.png" },
  { name: "Cognizant", src: "/companies/cognizent.png" },
  { name: "Google", src: "/companies/google.png" },
  { name: "Infosys", src: "/companies/infosys.png" },
  { name: "JPMorgan Chase", src: "/companies/jpmc.png" },
  { name: "Microsoft", src: "/companies/microsoft.png" },
  { name: "TCS", src: "/companies/tcs.png" },
  { name: "Tech Mahindra", src: "/companies/tech-mahindra.png" },
  { name: "Wells Fargo", src: "/companies/wells-fargo.png" },
  { name: "Wipro", src: "/companies/wipro.png" },
] as const;

export const DEFAULT_ABOUT_PAGE_CONTENT: AboutPageContent = {
  pageTitle: "About Jobbersoft",
  introMarkdown: `Jobbersoft is not only an online learning platform but also a reliable recruitment agency in New Jersey, USA. We understand the challenges of hiring and recognize the significant impact that the right candidate can have on the success of an organization. Our expert team works tirelessly to connect companies with the most skilled professionals in the industry. Trust us to help you find the best talent for your organization.

Our comprehensive training programs in the most advanced technologies are in high demand by companies across various industries. We aim to transform ordinary learners into expert professionals, making them industry-ready and highly sought after by employers. Our courses are designed to match the current industry and market demands and standards, ensuring that our candidates have the skills and knowledge required to excel in their roles.

At Jobbersoft, we also provide recruitment services to companies looking to hire the best talent. We understand the importance of finding the right fit for an organization, and we go the extra mile to ensure that our candidates are the perfect match. We work closely with companies to understand their unique requirements and find the most suitable candidates from our pool of highly skilled professionals.

Our commitment to excellence is reflected in our periodic reviews and updates to our training programs to keep pace with the latest trends in the industry. This approach ensures that our candidates are not only industry-ready but also able to adapt to the ever-changing demands of the market.`,
  overviewTitle: "Overview",
  overviewBody:
    "Jobbersoft is known to provide best-in-class training solutions in cutting-edge technologies like Salesforce, Azure, DevOps, Amazon Web Services, SailPoint, Splunk, Business Analysis, Quality Analysis, Java, .NET, Performance Testing, and many more.",
  helpTitle: "How can we help you?",
  helpItems: [
    {
      title: "Career Guidance",
      body: "It's important to put effort into choosing a path that leads to a successful career. This can become very easy with the right skills and correct guidance. Jobbersoft holds expertise in skill building and preparing students to match the expectations of employers.",
    },
    {
      title: "Expert Instruction",
      body: "The expert instructors at Jobbersoft are dedicated to developing technical and interpersonal skills in the learners. We have top-notch industry experts excelling in their domains for over two decades.",
    },
    {
      title: "Lifetime Access",
      body: "Jobbersoft provides you full lifetime access to quality course content, student portal, and other resources available in the portal to all registered learners.",
    },
    {
      title: "Lifelong Learning",
      body: "Securing the future of our learners is our primary objective, and we strive to provide seamless learning to all our students in a comfortable way.",
    },
  ],
  clientsEyebrow: "Businesses are finding great employees",
  clientsTitle: "Trusted by the biggest business names",
  clientsSubtitle:
    "Our clients have always trusted our expertise and advice. Some of our top recruiting clients.",
};

export function parseAboutPageContent(raw: unknown): AboutPageContent | null {
  const parsed = aboutPageContentSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function parseAboutPageContentJson(json: string | null | undefined): AboutPageContent {
  if (!json?.trim()) return DEFAULT_ABOUT_PAGE_CONTENT;
  try {
    return parseAboutPageContent(JSON.parse(json)) ?? DEFAULT_ABOUT_PAGE_CONTENT;
  } catch {
    return DEFAULT_ABOUT_PAGE_CONTENT;
  }
}
