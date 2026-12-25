// lib/siteContent.ts
// Public website copy for Aroxes Group. Plain words, one outcome per line, no prices.
// Source: "Aroxes Group website content" (14 Dec 2026), points 1, 2, 4, 5 and 6.

export const BRAND = {
  name: "Aroxes Group",
  tagline: "Empowering businesses. Simplifying everyday life.",
  siteUrl: "https://www.aroxes.com",
};

// Where visitors are sent for every "Book a free consultation" button.
export const CONSULTATION_HREF = "/contact";

export type Cta = { label: string; href: string };

// ------------------------------------------------------------------ services

export type ServiceFaq = { q: string; a: string };

export type ServicePage = {
  slug: string;
  /** Which built-in picture to show. Empty means the one matching the slug. */
  art?: string;
  /** Picture, GIF or video uploaded in admin. Replaces the built-in illustration. */
  media?: string;
  name: string;
  icon: string;
  hook: string;
  cardText: string;
  cardCta: string;
  overviewText: string;
  seo: { title: string; description: string };
  hero: { headline: string; subheadline: string; primary: Cta; secondary?: Cta };
  story?: { title: string; paragraphs: string[]; closing?: string };
  problem?: { title: string; text: string; points?: string[] };
  youGetTitle: string;
  youGet: { title: string; text: string; icon?: string }[];
  roles?: { role: string; sees: string }[];
  rolesNote?: string;
  steps?: { title: string; text: string }[];
  stepsTitle?: string;
  worksWith?: string;
  whyStart?: string;
  result?: string;
  resultLabel?: string;
  bestFor?: string;
  faqs?: ServiceFaq[];
  sample?: boolean;
  closing: { headline: string; text?: string; button: Cta; whatsapp?: boolean };
};

export const SERVICES: ServicePage[] = [
  {
    slug: "mobile-erp",
    name: "Mobile ERPs",
    icon: "Smartphone",
    hook: "Run your business from your phone.",
    cardText: "Orders, stock, cash, approvals and required features in one app for you, your managers and your entire team.",
    cardCta: "Explore Mobile ERPs",
    overviewText: "Orders, stock, cash and approvals in one app, built around how your team already works.",
    seo: {
      title: "Mobile ERP Development for Distributors & Traders – Aroxes Group",
      description: "Orders, stock, cash and approvals on your phone. A mobile ERP built around your business. Book a free consultation.",
    },
    hero: {
      headline: "Your whole business, in your hand.",
      subheadline:
        "Sales, stock, cash, approvals and your team, live on your phone. Built for enterprises, distributors, and traders who can't run everything from a desk.",
      primary: { label: "Book a free consultation", href: "/contact?topic=mobile-erp" },
      secondary: { label: "Chat on WhatsApp", href: "#whatsapp" },
    },
    story: {
      title: "Picture this",
      paragraphs: [
        "You're at a wedding, an airport or a supplier meeting. An outlet wants a discount, and the salesman is dealing with it.",
        "Your phone buzzes. You see the shop's balance, the ordered quantities and the salesman who's waiting for approval. You tap Approve.",
        "Connected systems get the order, the stock updates and your dashboard shows the sale. You never made a call.",
      ],
      closing: "That's a mobile ERP.",
    },
    youGetTitle: "What you get",
    youGet: [
      { icon: "LayoutDashboard", title: "Owner dashboard", text: "Today's sales, collections, stock value and transactions on one screen." },
      { icon: "Smartphone", title: "Mobile orders", text: "Salesmen book orders on the app, with prices, then schemes and discounts applied automatically." },
      { icon: "BadgeCheck", title: "One-tap approvals", text: "Discounts, credit, returns and expenses reach the right person's phone for a quick yes or no." },
      { icon: "Boxes", title: "Stock on the go", text: "Warehouse staff record goods in and out on mobile, so stock is always current. Moreover, system always compares stock movements with the numbers they enter and show differences." },
      { icon: "Wallet", title: "Cash and collections", text: "Every payment collected is recorded on the spot and matched to the right invoice." },
      { icon: "GitBranch", title: "Multi-branch view", text: "Compare branches side by side, or open one to see the detail." },
    ],
    roles: [
      { role: "Owner", sees: "Live dashboard, approvals, all branches" },
      { role: "Branch manager (if applicable)", sees: "Branch sales, team, stock, local approvals" },
      { role: "Salesman", sees: "Orders, customer balances, targets, schemes" },
      { role: "Accountant", sees: "Collections, deposits, receivables, reports" },
      { role: "Operations Manager", sees: "Stock in and out, dispatch, returns" },
    ],
    stepsTitle: "How it works",
    steps: [
      { title: "Free consultation", text: "We learn how your business runs and show you a working example on a phone." },
      { title: "Plan the first step", text: "We pick the workflow that hurts most, usually cash collections, untracked transactions or approvals (on the call)." },
      { title: "Build and go live", text: "You see progress every week. After major updates, your team gets trained, and then your system goes live." },
      { title: "Grow at your pace", text: "We will gradually add minor features at your convenience and suggest improvements as you grow." },
    ],
    worksWith: "Excel, your current accounting software, WhatsApp, and it provides FBR-ready reporting for Pakistan.",
    faqs: [
      { q: "Do I need new phones?", a: "No, it runs on the Android and iPhone devices your team already has." },
      { q: "Does it work with weak internet?", a: "Yes, your entries are saved locally and sync automatically when the signal returns." },
      { q: "Can I start with just one part?", a: "Yes, that is how we recommend starting." },
    ],
    closing: {
      headline: "See your business on your phone.",
      text: "Book a free consultation and we'll show you a live demo.",
      button: { label: "Book a free consultation", href: "/contact?topic=mobile-erp" },
      whatsapp: true,
    },
  },
  {
    slug: "retail-pos-systems",
    name: "Retail & Enterprise Systems",
    icon: "Store",
    hook: "Track everything from your desk. Each movement recorded.",
    cardText: "Accounts tracking, clear daily sales, live stock, employee records, and custom add-ons for your enterprise.",
    cardCta: "Explore Retail & Enterprise",
    overviewText: "Accounts, sales, stock and employee records in one system, shaped around your enterprise.",
    seo: {
      title: "Retail & Enterprise Systems Development – Aroxes Group",
      description: "A system of your own for routes, stock, empties, outlet credit, cash and tax reports, built around how your enterprise works. Book a free consultation.",
    },
    hero: {
      headline: "Your whole enterprise, on one desk.",
      subheadline:
        "Accounts, sales, stock and employee records, updated as your day happens. Built for enterprises, retail chains and traders who need every movement on record.",
      primary: { label: "Book a free consultation", href: "/contact?topic=retail-pos-systems" },
      secondary: { label: "Chat on WhatsApp", href: "#whatsapp" },
    },
    story: {
      title: "Picture this",
      paragraphs: [
        "It's six in the evening at your distribution. The vehicles are back from their routes, loaded with unsold cases, empties and cash.",
        "Each route is settled on screen: what went out, what was sold, what came back and what is still on credit. If any empty bottles are missing, you know right away and ask the relevant employee before he leaves.",
        "Stock, outlet balances and cash are already up to date. You check the day on your dashboard and go home without waiting for registers to be totalled.",
      ],
      closing: "That's your distribution on one system.",
    },
    youGetTitle: "What you get",
    youGet: [
      { icon: "ShoppingCart", title: "Online order taking", text: "Orders are booked online, route by route, and reach the office as soon as they are taken." },
      { icon: "ReceiptText", title: "Invoicing and dispatch", text: "Turn booked orders into invoices and dispatch them quickly, without typing anything twice." },
      { icon: "Truck", title: "Load-out and settlement", text: "Prepare each vehicle's load sheet in the morning, then settle sales, returns and cash against it in the evening." },
      { icon: "Recycle", title: "Stock and empties", text: "Filled goods and empties are tracked separately, going out and coming back, and reconciled at the warehouse." },
      { icon: "BadgePercent", title: "Schemes and discounts", text: "Set your schemes and discounts once, and they are applied to each invoice consistently." },
      { icon: "BookOpen", title: "Outlet ledger and credit", text: "Every outlet has a running balance, so credit and overdue amounts are always current." },
      { icon: "Landmark", title: "Cash, banks and expenses", text: "Check cash collected against bank deposits, and keep a record of every expense." },
      { icon: "ChartColumn", title: "Reports for decisions", text: "Plan your next order with stock reports, track where money goes through sheets and statements, and prepare tax reports, all from the same records." },
      { icon: "Users", title: "Employees and payroll", text: "Staff records, loans, salaries and payslips, kept in the same system as the rest of your business." },
    ],
    roles: [
      { role: "Owner", sees: "Live dashboard, profit, outstanding balances, all routes" },
      { role: "Operations Manager", sees: "Load sheets, stock, empties, returns" },
      { role: "Preseller / Salesman", sees: "Route outlets, orders, customer balances, schemes" },
      { role: "Accountant", sees: "Collections, deposits, expenses, payroll, tax reports" },
      { role: "Data entry operator", sees: "Invoices, route settlements, product and outlet records" },
    ],
    stepsTitle: "How it works",
    steps: [
      { title: "Free consultation", text: "We learn how your distribution or enterprise runs today: routes, warehouse, empties, credit and the software you already use." },
      { title: "Plan the first step", text: "We pick the area that hurts most, usually outlet credit or route settlement." },
      { title: "Build and go live", text: "You see progress every week. After major updates, your team gets trained, and then your system goes live." },
      { title: "Grow at your pace", text: "We add features at your convenience and suggest improvements as you grow." },
    ],
    worksWith: "Excel, your current accounting software, WhatsApp, and other tools (which you want to connect).",
    bestFor: "Beverage and FMCG distributors, enterprises or multi-branch retailers that need a system of their own, built around their routes and rules.",
    faqs: [
      { q: "Is the system only for our business?", a: "Yes, it is set up for your business alone, with your own data, workflows and reports." },
      { q: "Can it handle returnable bottles and crates?", a: "Yes, empties are tracked in both directions and reconciled at the warehouse." },
      { q: "Can I move my current outlets and products across?", a: "Yes, we can import them from Excel, so you don't start from zero." },
      { q: "Can I see my business when I'm away?", a: "Yes, owners get a mobile view of sales, stock and cash." },
    ],
    closing: {
      headline: "See every movement in your business.",
      text: "Book a free consultation and tell us what you need to keep track of.",
      button: { label: "Book a free consultation", href: "/contact?topic=retail-pos-systems" },
      whatsapp: true,
    },
  },
  {
    slug: "ai-automation-agents",
    name: "AI Automation Agents",
    icon: "Bot",
    hook: "Let agents handle the repetitive work.",
    cardText: "AI helpers that read messages, give useful insights, generate flexible reports, and automate grunt work so your team can focus on important tasks.",
    cardCta: "Explore AI Agents",
    overviewText: "AI helpers that read, sort and follow up for you, so your team spends time on customers instead of copying data.",
    seo: {
      title: "AI Automation Agents for Business – Aroxes Group",
      description: "AI agents that capture WhatsApp orders, follow up quotes and send you a daily report. Book a free consultation.",
    },
    hero: {
      headline: "Let agents handle the repetitive work.",
      subheadline:
        "AI helpers that read messages, give useful insights, generate flexible reports, and automate grunt work so your team can focus on important tasks.",
      primary: { label: "Book a free consultation", href: "/contact?topic=ai-automation-agents" },
    },
    problem: {
      title: "The problem",
      text: "",
      points: [
        "Orders, transaction details and return approvals arrive as voice notes, photos or texts across multiple devices and business tools, with no task prioritization or workflow automation.",
        "There are no meaningful sales insights based on patterns or market trends.",
      ],
    },
    youGetTitle: "What our agents can do",
    youGet: [
      { icon: "MessageCircle", title: "WhatsApp order capture", text: "Messages turn into clean, structured orders that go to your team for a quick confirmation." },
      { icon: "FileChartColumn", title: "Daily owner report", text: "Yesterday's sales, collections, stock and expenses on your WhatsApp or email every morning." },
      { icon: "BellRing", title: "Quotation follow-up", text: "Every quote has an owner and a follow-up date, with reminders to your team and optional polite nudges to customers." },
      { icon: "Wallet", title: "Payment reminders", text: "Overdue balances get a gentle reminder, and your team gets a daily list of who to call." },
      { icon: "ScanText", title: "Invoice and receipt reading", text: "Take a photo of any bill or receipt. An agent reads the details and fills them in, ready for you to check and approve." },
      { icon: "MessageSquareText", title: "Questions answered", text: "Ask questions in everyday language and get clear answers based on your own records." },
    ],
    stepsTitle: "How it works",
    steps: [
      { title: "Pick one job", text: "We choose the repetitive task that takes your most time." },
      { title: "Connect your data", text: "Your ERP, accounting software, Excel or Google Sheets." },
      { title: "Test with your team", text: "We test the agent alongside your team until you trust in its performance, and then we deploy it." },
    ],
    whyStart:
      "AI reads and sorts. Your totals are always calculated by your system, never guessed, and a person approves anything important.",
    sample: true,
    faqs: [
      { q: "Will it make mistakes with my numbers?", a: "Money totals are calculated by your system, not by the AI. The AI reads and sorts, and people confirm what matters." },
      { q: "Do my customers need to install anything?", a: "No, they keep using the tools the way they do today." },
      { q: "Can I start with just a daily report?", a: "Yes, it's the fastest way to see what automation can do." },
    ],
    closing: {
      headline: "Which task would you hand over first?",
      text: "Tell us, and we'll show you how an agent can handle it.",
      button: { label: "Book a free consultation", href: "/contact?topic=ai-automation-agents" },
      whatsapp: true,
    },
  },
  {
    slug: "custom-saas-development",
    name: "Custom SaaS Application Development",
    icon: "Layers",
    hook: "Turn your idea into a product people can use.",
    cardText: "Web, mobile or desktop applications built from scratch around your idea.",
    cardCta: "Explore Custom SaaS",
    overviewText: "A web and mobile product built from scratch for your idea, ready for real users.",
    seo: {
      title: "Custom SaaS Application Development – Aroxes Group",
      description: "We design and build SaaS products from idea to launch. We built Distroline and Avoeline ourselves. Book a free consultation.",
    },
    hero: {
      headline: "Turn your idea into a product people can use.",
      subheadline:
        "We design, build and launch SaaS applications for founders and businesses. We use the same process that produced our own products, Distroline and Avoeline.",
      primary: { label: "Book a free consultation", href: "/contact?topic=custom-saas-development" },
      secondary: { label: "See our products", href: "/products" },
    },
    problem: {
      title: "Why choose us",
      text: "Off-the-shelf software rarely fits a new idea, and a badly built first version is expensive to fix later. You need a team (like us) that can shape the idea, build it properly and stay with you after launch.",
    },
    youGetTitle: "What you get",
    youGet: [
      { icon: "Lightbulb", title: "Idea to plan", text: "We help you decide what the first version needs, and what can wait." },
      { icon: "PenTool", title: "Design that's easy to use", text: "Clear screens for web and mobile, tested on real people before we build everything." },
      { icon: "ShieldCheck", title: "Security you can rely on", text: "We protect your application against cyberattacks, apply security updates promptly and back up your data regularly." },
      { icon: "LayoutDashboard", title: "Dashboards and reports", text: "Admin screens so you can manage users, content and see how the product is doing." },
      { icon: "TrendingUp", title: "Built to grow", text: "A solid foundation that handles more users and new features without a rebuild." },
      { icon: "Rocket", title: "Launch and support", text: "We host your solution according to your requirements and provide ongoing support to resolve issues and make improvements." },
    ],
    stepsTitle: "How we build",
    steps: [
      { title: "Discover", text: "We listen, ask questions and define who the product is for." },
      { title: "Design", text: "You see the screens and flow before development begins." },
      { title: "Build", text: "We build in short cycles and show working software every week." },
      { title: "Launch", text: "We release, train your team and monitor the first weeks." },
      { title: "Improve", text: "We keep adding features based on what your users do." },
    ],
    resultLabel: "Proven in practice",
    result: "We built and operate our own products, Distroline for distribution management and Avoeline for event management.",
    faqs: [
      { q: "Do I own the code?", a: "Ownership is agreed in writing before we start, so there are no surprises." },
      { q: "How long does a first version take?", a: "It depends on the idea. After a free consultation we give you a clear timeline with fixed deliverables." },
      { q: "Can you take over a software project someone else started?", a: "Often, yes. We review it first and tell you honestly what we'd keep and what we'd change." },
    ],
    closing: {
      headline: "Have an idea? Let's shape it.",
      text: "Tell us what you want to build and we'll tell you how we'd approach it.",
      button: { label: "Book a free consultation", href: "/contact?topic=custom-saas-development" },
      whatsapp: true,
    },
  },
];

export function getService(slug: string) {
  return SERVICES.find((s) => s.slug === slug);
}

export const WHY_AROXES: { title: string; text: string; icon: string }[] = [
  { icon: "Ear", title: "We listen before we suggest", text: "We first learn how your day actually runs, from the owner's desk to delivery, and then recommend a solution." },
  { icon: "UserRound", title: "One person who knows your story", text: "You get a dedicated project coordinator who works closely with our team, so you never have to explain your problem twice." },
  { icon: "BellRing", title: "You hear bad news early", text: "If something is delayed or not working, we tell you right away and share a plan to fix it." },
  { icon: "ReceiptText", title: "No surprise costs", text: "If your requirements change, we explain the effect on cost and timeline, and proceed only after you approve." },
  { icon: "RefreshCw", title: "We follow Scrum", text: "Every week, you get a plain summary of what's done, what's next and what we need from you." },
  { icon: "GraduationCap", title: "We stay until your team is confident", text: "We train your staff in their preferred language, using familiar business terms, so they can adopt the system quickly and confidently." },
];

export const GENERAL_FAQS: ServiceFaq[] = [
  { q: "Do I have to replace my current software?", a: "No, we usually connect to what you use today and add to it." },
  { q: "How long does a project take?", a: "A first version of a single workflow typically goes live in a few weeks. After the consultation we give you a clear timeline." },
  { q: "How much does it cost?", a: "It depends on what you need. Book a free consultation and we'll send a clear proposal with fixed deliverables." },
  { q: "Do you work outside Pakistan?", a: "Yes, we work with businesses in the UAE and across the wider Gulf region remotely." },
];

// ---------------------------------------------------------------------- home

export const TESTIMONIALS: { quote: string; author: string; company: string }[] = [
  {
    quote:
      "Distroline transformed our entire Distribution's workflows. Now, I have whole track of Income, Expenses, Stock, Empties, On-Credit Outlets' Balances, Employee Loans or Taxes. Along these features, I strongly recommend it for CCBPL Distributions.",
    author: "Imran Ali",
    company: "",
  },
  {
    quote:
      "Before Distroline, our day-end figures lived in registers and WhatsApp messages, and we only knew where we stood at year-end. Now stock, cash, accounts and outlet balances sit in one place, and I can check the status of all operations from my phone without calling anyone.",
    author: "Ali Nagra",
    company: "",
  },
];

export const HOME = {
  eyebrow: "Manual work in the age of AI",
  headline: "Systems that streamline your business",
  subheadline:
    "We build AI automation agents, mobile ERPs, retail and enterprise systems, and custom SaaS applications for businesses in Pakistan and the UAE.",
  servicesTitle: "What we build",
  servicesSubtitle: "Four ways we help your business run smoother. Start with one, add more when you're ready.",
  productsTitle: "Products we've built",
  productsSubtitle: "Ready-to-use platforms, made from real client work.",
  whyTitle: "Why Businesses Choose Aroxes",
  how: {
    title: "How we work",
    subtitle: "A simple process, so you always know what happens next.",
    steps: [
      { icon: "MessagesSquare", title: "Talk to us", text: "A free 30-60 minute call. You tell us how your business runs and requirements." },
      { icon: "ClipboardList", title: "Plan together", text: "We agree what to build first then send a clear proposal with scope and timeline." },
      { icon: "CodeXml", title: "Build and launch", text: "You see working software every week. After major updates, we train your team, and then we go live together." },
      { icon: "LifeBuoy", title: "Support and grow", text: "We stay close after launch and suggest improvements as you grow." },
    ],
  },
  testimonialsTitle: "What clients say",
  closing: {
    headline: "Let's talk about what your business needs.",
    text: "Book a free 30-60 minute consultation. We'll listen, show you what's possible, and tell you honestly where our solution will help.",
  },
};

// --------------------------------------------------------------------- about

export const ABOUT = {
  headline: "Empowering businesses. Simplifying everyday life.",
  subheadline:
    "Aroxes Group is a Lahore-based technology company building practical solutions for businesses.",
  storyTitle: "Our story",
  story: [
    "We started Aroxes Group after years of building mobile ERPs, retail systems and automation for businesses in Pakistan. We kept meeting the same owner: hardworking, growing, and stuck. Their team worked hard all day, but the owner only saw the real numbers at month end, buried in Excel sheets and WhatsApp chats.",
    "So we build differently. We don't sell giant projects that take a year to go live. We start with the one thing that hurts most, make it work, and grow with you. Along the way we built two products of our own, Distroline and Avoeline, so we know what it takes to run software that real people depend on.",
  ],
  beliefsTitle: "What we believe",
  beliefs: [
    { title: "Practical over impressive", text: "If your team won't use it daily, it doesn't matter how advanced it is.", icon: "Hammer" },
    { title: "Progress you can see", text: "We start with one problem, solve it properly, and build the next step on what already works.", icon: "Footprints" },
    { title: "Shaped around your business", text: "Our solutions follow the way you work and connect with the tools your team already uses.", icon: "Puzzle" },
    { title: "Advice you can trust", text: "We recommend only what will help you, and we say so plainly when software is not the answer.", icon: "Handshake" },
  ],
  mission: "To give every business, from a growing venture to an established enterprise, control over everything from major decisions to the smallest details, through solutions that are simple enough to use every day.",
  vision: "A future where every business owner knows where their business stands at any moment, and decides with confidence. Starting in Pakistan and the Gulf.",
  glanceTitle: "Aroxes Group at a glance",
  // Services and products are added on the page from their own lists, so new ones appear by themselves.
  glance: [{ label: "Markets", value: "Pakistan and the UAE" }],
  closing: { headline: "Let's talk about your business." },
};

// ------------------------------------------------------------------- services

export const SERVICES_PAGE = {
  seo: {
    title: "Services – Mobile ERP, POS, AI Agents & Custom SaaS | Aroxes Group",
    description: "Mobile ERPs, retail and enterprise systems, AI automation agents and custom SaaS development. Book a free consultation.",
  },
  hero: {
    headline: "Software built around your business.",
    subheadline:
      "Four services, one team. We start with the problem that costs you more than solution.",
    button: "Book a free consultation",
  },
  coreTitle: "Our services",
  whyTitle: "Why Aroxes",
  faqTitle: "Questions we hear most",
  closing: {
    headline: "Not sure where to start?",
    text: "Tell us what slows your business down. We'll suggest the one thing worth fixing first.",
    button: "Book a free consultation",
  },
};

// ------------------------------------------------------------------- contact

export const CONTACT_PAGE = {
  seo: {
    title: "Contact Aroxes Group – Book a Free Consultation",
    description: "Email info@aroxes.com or book a free 30-60 minute consultation.",
  },
  headline: "Let's talk about your business.",
  subheadline:
    "Book a free 30-60 minute consultation. We'll listen, show you what's possible, and tell you honestly where our solution will help.",
  formTitle: "Book a free consultation",
  button: "Book my free consultation",
  reassurance: "We reply within one working day. No spam, and we never share your details.",
  success: "Thank you! We'll contact you within one working day to set a time.",
  countries: ["Pakistan", "UAE", "Saudi Arabia", "Oman", "Other"],
  businessTypes: ["Distributor", "Wholesaler", "Trader", "Manufacturer", "Retail / multi-branch", "Other"],
  teamSizes: ["1–10", "11–50", "51–150", "150+"],
  helpOptions: [
    { value: "Mobile ERPs", label: "Mobile ERPs", topic: "mobile-erp" },
    { value: "Retail & Enterprise Systems", label: "Retail & Enterprise Systems", topic: "retail-pos-systems" },
    { value: "AI Automation Agents", label: "AI Automation Agents", topic: "ai-automation-agents" },
    { value: "Custom SaaS Development", label: "Custom SaaS Application Development", topic: "custom-saas-development" },
    { value: "Distroline", label: "A product: Distroline", topic: "distroline" },
    { value: "Avoeline", label: "A product: Avoeline", topic: "avoeline" },
    { value: "Not sure yet", label: "Not sure yet", topic: "not-sure" },
  ],
};

// ------------------------------------------------------------------ products

export const PRODUCTS_PAGE = {
  seo: {
    title: "Products – Distroline and Avoeline",
    description: "SaaS products by Aroxes Group for distribution, events and more.",
  },
  headline: "Products",
  subheadline: "Ready-to-use platforms built from what we've learned working with real businesses.",
};

// -------------------------------------------------------------- page metadata

export const PAGE_SEO = {
  home: {
    title: "Aroxes Group – Mobile ERP, POS, AI Agents & Custom SaaS",
    description:
      "We build mobile ERPs, retail & enterprise systems, AI automation agents and custom SaaS applications for businesses in Pakistan and the UAE. Book a free consultation.",
  },
  about: {
    title: "About Aroxes Group – Practical Software from Lahore",
    description: "We build mobile ERPs, retail systems, AI automation and SaaS products for growing businesses.",
  },
  careers: {
    title: "Careers at Aroxes Group – Lahore",
    description: "Join a small team building mobile ERP and automation for real businesses.",
  },
};
