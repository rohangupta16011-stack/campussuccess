// Content for the /services/* landing pages. Every claim here restates what the
// homepage already says (Services, Courses, Industries, WhyUs, TrustStrip):
// no new prices, durations or outcome numbers.

export type ServicePage = {
  slug: string;
  eyebrow: string;
  /** H1. */
  title: string;
  /** <title>; the layout template appends " | Campus Success". */
  metaTitle: string;
  description: string;
  intro: string;
  sections: { heading: string; items: string[] }[];
  faqs: { q: string; a: string }[];
  cta: { label: string; href: string };
};

const CONTACT_ANSWER =
  "Fill in the enquiry form on our homepage, email anikita@campussuccess.in, call +91 98774 19210 or message us on WhatsApp. We'll get back to you to understand what you need.";

export const SERVICE_PAGES: ServicePage[] = [
  {
    slug: "corporate-recruitment",
    eyebrow: "For corporates",
    title: "Recruitment and HR services for IT and Non-IT companies",
    metaTitle: "Recruitment & HR Services for Companies in India",
    description:
      "End-to-end recruitment and employee lifecycle management for IT and Non-IT companies: fresher to leadership hiring, onboarding, payroll and compliance.",
    intro:
      "Campus Success works as an extension of your people function. We hire for IT and Non-IT organizations, from skilled, semi-skilled and unskilled workforce to freshers, experienced professionals and leadership, and we can run the HR operations that follow the hire.",
    sections: [
      {
        heading: "Recruitment",
        items: [
          "Skilled, semi-skilled and unskilled workforce hiring",
          "Freshers, experienced and leadership talent",
          "Talent acquisition and onboarding",
        ],
      },
      {
        heading: "Employee lifecycle management",
        items: [
          "HR operations",
          "Payroll, compliance and performance management",
          "Employee engagement, learning and development",
          "Exit management",
        ],
      },
      {
        heading: "Industries and roles we hire for",
        items: [
          "Information Technology, Power & Energy, HR & Consulting, Electronics & Commodities",
          "Software developers, QA professionals and AI/ML professionals",
          "Marketing & sales, graphic designers, BPO & customer support",
        ],
      },
    ],
    faqs: [
      {
        q: "Do you hire for both IT and Non-IT roles?",
        a: "Yes. We recruit for IT and Non-IT organizations, including software development, QA, AI/ML, marketing and sales, design, and BPO and customer support roles.",
      },
      {
        q: "Which levels of experience do you recruit for?",
        a: "Freshers, experienced professionals and leadership roles, as well as skilled, semi-skilled and unskilled workforce.",
      },
      {
        q: "Can you handle HR after the hire?",
        a: "Yes. Beyond recruitment we offer employee lifecycle management: onboarding, HR operations, payroll, compliance, performance management, engagement, learning and development, and exit management.",
      },
      {
        q: "Which organizations have you worked with?",
        a: "Organizations we have worked with include Klugerkopf Consulting, V'NSPIRE Solutions, Kuber Agro Industries, Teleperformance, Ardour Seeds, Anandita Sales and India Power Corporation.",
      },
      { q: "How do we start?", a: CONTACT_ANSWER },
    ],
    cta: { label: "Hire with Campus Success", href: "/#contact" },
  },
  {
    slug: "institution-programs",
    eyebrow: "For educational institutions",
    title: "Employability and placement-readiness programs for colleges",
    metaTitle: "Employability Training Programs for Colleges",
    description:
      "Industry-led programs that bridge the academia–industry gap: mock interviews, group discussions, aptitude tests, soft skills and career counselling for students.",
    intro:
      "Campus Success partners with colleges and universities to lift student employability through hands-on, industry-led programs, so students walk into placement season already familiar with how employers assess them.",
    sections: [
      {
        heading: "What a campus program can include",
        items: [
          "Mock interviews and interview preparation",
          "Group discussions (GDs) and case studies",
          "Aptitude tests and mock assessments",
          "Employability training and soft skills",
          "Industry-readiness sessions and career counselling",
        ],
      },
      {
        heading: "Why institutions work with us",
        items: [
          "Programs built around what employers actually need",
          "Recruitment experience across IT and Non-IT industries",
          "A career-first approach that stays invested in student outcomes",
        ],
      },
    ],
    faqs: [
      {
        q: "What does an institution partnership include?",
        a: "Mock interviews, group discussions and case studies, aptitude tests and mock assessments, employability and soft-skills training, and industry-readiness and career counselling sessions.",
      },
      {
        q: "Who runs the sessions?",
        a: "Campus Success is led by HR and recruitment professionals, so sessions reflect how employers actually screen and interview candidates.",
      },
      {
        q: "Can the program be tailored to our students?",
        a: "Yes. Tell us your students' streams, year and placement goals, and we'll shape the program around them.",
      },
      { q: "How do we start?", a: CONTACT_ANSWER },
    ],
    cta: { label: "Partner with your campus", href: "/#contact" },
  },
  {
    slug: "career-courses",
    eyebrow: "For students and professionals",
    title: "Career courses with placement assistance",
    metaTitle: "Product, AI & HR Courses with Placement Help",
    description:
      "Practical courses in Product Management, AI Product Management, Generative AI and HR, plus resume building, interview prep and placement assistance.",
    intro:
      "For students, freshers and working professionals, Campus Success offers future-ready, practical courses together with the career support that turns a course into a job: resume building, interview preparation and placement assistance.",
    sections: [
      {
        heading: "Technology and product management",
        items: ["Product Management", "AI Product Management", "Generative AI", "Project Management"],
      },
      {
        heading: "Human resource management",
        items: ["HR Management", "Payroll Management", "HR Strategy", "Use of AI in HR"],
      },
      {
        heading: "Career support",
        items: [
          "Resume building and profile enhancement",
          "Interview preparation and mock interviews",
          "Career counselling and guidance",
          "Skill assessment and job-search support",
          "Placement assistance",
        ],
      },
    ],
    faqs: [
      {
        q: "Which courses do you offer?",
        a: "Product Management, AI Product Management, Generative AI and Project Management, and HR Management, Payroll Management, HR Strategy and Use of AI in HR.",
      },
      {
        q: "Who are the courses for?",
        a: "Students, freshers and working professionals who want practical, role-oriented skills.",
      },
      {
        q: "Do you help with placements?",
        a: "Yes. Courses come with resume building, interview preparation, career counselling and placement assistance. You can also share your profile on our Apply for Jobs page for open roles.",
      },
      { q: "How do I enrol?", a: CONTACT_ANSWER },
    ],
    cta: { label: "Explore courses & placements", href: "/#contact" },
  },
];

export function getServicePage(slug: string) {
  return SERVICE_PAGES.find((p) => p.slug === slug);
}
