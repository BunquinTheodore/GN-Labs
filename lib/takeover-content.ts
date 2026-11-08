// Copy for the 90-Day Brand Takeover offer, taken from the GN Labs
// proposal deck (GN-Labs-Proposal-Pictures, November 2026). Edit the
// offer here; the /takeover page and the homepage section read from it.

export type Box = { title: string; body: string };
export type PricedBox = Box & { price: string };

export const offer = {
  title: ["The 90-day", "brand takeover"],
  summary:
    "A free website, 20 graphics and 6 videos a month, and a promo campaign, built and run for you.",
  byline: "Prepared by Theodore Bunquin, GN Labs",
  date: "November 2026",
  price: "₱4,000",
  termMonths: "3",
  slots: "8",
} as const;

export const audience = {
  intro:
    "Businesses with a good product or service and real customers, but a quiet or inconsistent online presence.",
  items: [
    { title: "Cafes and restaurants", body: "Food and beverage brands of any size." },
    { title: "Professional services", body: "Legal, accounting and consulting." },
    { title: "Real estate and construction", body: "Developers, builders and agents." },
    { title: "E-commerce and retail", body: "Online shops and product brands." },
    { title: "Agencies and marketing", body: "Teams that sell their expertise." },
    { title: "Events and communities", body: "Clubs, organizers and community brands." },
  ] satisfies Box[],
  notAFit:
    "You want instant results or quick wins (organic growth takes time), you want paid ads managed (we do organic marketing only), you have no product or service to show yet, or you cannot give us admin access to your accounts.",
};

export const brands = [
  "Bluemoon Cafe",
  "The Hideout",
  "GN Ventures",
  "Rotary Club",
  "Construction Hub",
  "Pilotos Ground",
  "After Hours",
  "Cargado Strategies",
  "Forge PH",
];

export const plan = {
  items: [
    {
      title: "Always posting",
      body: "20 branded graphics and 6 short videos a month, planned, captioned and posted. You never write a caption.",
      price: "₱18,000",
    },
    {
      title: "Busy day campaigns",
      body: "One promo a month (a bundle, a limited item or a giveaway) with the offer copy, posting, and outreach to relevant communities and groups.",
      price: "₱8,000",
    },
    {
      title: "Website care",
      body: "Hosting, content and price updates, fixes and ongoing website maintenance.",
      price: "₱3,000",
    },
    {
      title: "Reports and support",
      body: "A monthly report and call on what got attention and what to promote next, plus one group chat with us. Replies within one business day.",
      price: "₱4,000",
    },
  ] satisfies PricedBox[],
  totalSeparately: "₱33,000",
};

export const phases = {
  intro:
    "The first month after you sign is planning only. Execution runs for the 3 months after it.",
  items: [
    {
      title: "Plan",
      body: "Kickoff call, then your 90-day calendar, promo plan and website. Website live within 14 days. You follow progress on a shared tracker.",
    },
    {
      title: "Launch",
      body: "Posting starts: 20 graphics and 6 videos. Your first promo goes out, with your first monthly report.",
    },
    {
      title: "Grow",
      body: "A second promo built on what sold. Posting continues, with your monthly report and call.",
    },
    {
      title: "Refine",
      body: "A third promo and a website refresh. Your Google Maps review card arrives.",
    },
  ] satisfies Box[],
};

export const bonuses = {
  intro: "Included for the first 8 clients only.",
  items: [
    { title: "Website, free", body: "Built during the planning month.", price: "₱15,000" },
    {
      title: "90-day promo calendar",
      body: "What to promote and when, around holidays and payday weekends.",
      price: "₱3,000",
    },
    {
      title: "Google Maps review card",
      body: "Customers tap it to leave a review on Google Maps. Delivered in month 3.",
      price: "₱1,000",
    },
  ] satisfies PricedBox[],
  total: "₱19,000",
};

export const expectations = {
  intro:
    "We run organic marketing, not paid ads, so growth is steady rather than instant. We promise growth, consistent work and a clear schedule, and we show you what it produces every month.",
  items: [
    {
      title: "Day 1 to 3",
      body: "Kickoff call. You send your logo, photos and prices, and give us access to your accounts.",
    },
    { title: "Day 14", body: "Your website is live." },
    {
      title: "Planning month",
      body: "Your 90-day calendar, promo plan and first batch of content are ready.",
    },
    {
      title: "Month 1",
      body: "Posting starts, your first promo goes out and you get your first monthly report.",
    },
    { title: "Month 2", body: "A second promo built on what sold." },
    {
      title: "Month 3",
      body: "A third promo, a website refresh and your Google Maps review card.",
    },
  ] satisfies Box[],
};

export const scoreboard = {
  intro:
    "Every month you get a report and a call, so you always see what the work produced.",
  items: [
    { title: "Reach and followers", body: "On each platform we post to." },
    { title: "Website and reviews", body: "Visits and new Google Maps reviews." },
    { title: "Messages and inquiries", body: "What came in from your channels." },
    { title: "Best performers", body: "Which posts and promos got the most response." },
  ] satisfies Box[],
};

export const ownership: Box[] = [
  {
    title: "You own it",
    body: "Your website, graphics, videos and content belong to you for life. If we buy a domain for you, it is registered in your name.",
  },
  {
    title: "Your accounts",
    body: "You give us admin access to your social pages and accounts so we can post for you. They stay in your name, and you can remove our access at any time.",
  },
  {
    title: "If you leave",
    body: "We hand over every file and login, and the site moves to your own hosting. What we made stays yours.",
  },
];

export const guarantee = {
  headline:
    "Your website is live in 14 days. Not happy after month 1? You get 50% of your first month back and you keep the website.",
  items: [
    {
      title: "Delivery",
      body: "Website live within 14 days, and 20 graphics and 6 videos published by the end of month 1. The clock starts when we receive your logo, photos and prices.",
    },
    {
      title: "Not happy",
      body: "Tell us in writing before month 1 ends. We get 7 days to fix it. If you are still not happy, you get 50% of month 1 (₱2,000) back, the agreement ends and you keep the website.",
    },
    {
      title: "Every month",
      body: "If we miss a month's agreed deliverables, we make them up the next month at no cost.",
    },
  ] satisfies Box[],
};

export const terms = {
  items: [
    {
      title: "Payment",
      body: "₱4,000 per month in advance by GCash or bank transfer, starting with month 1. The planning month is included. 3-month minimum (₱12,000), then cancel any time with 30 days' notice.",
    },
    {
      title: "Scope",
      body: "Organic marketing only. Ads management, ad spend and domain names are not included. Extra pages, review cards and shoot days are add-ons.",
    },
    {
      title: "Content and campaigns",
      body: "Graphics and videos follow a calendar we agree in week one. We make the videos from your brand and website, and shoot days are available as an add-on. One promo a month with one revision round.",
    },
    {
      title: "What we need from you",
      body: "A 30-minute kickoff call, then your logo, photos and prices, and admin access to your social pages and accounts so we can post for you.",
    },
  ] satisfies Box[],
  addOns: {
    title: "Add-ons",
    body: "Quoted per business: extra website pages and review cards, photo and video shoot days, Shopify store, mobile app and motion graphics. Domain names are priced by the name you choose. If you want one, we buy it for you and add it to your budget.",
  } satisfies Box,
};

export const closing = {
  title: ["Claim a", "founding slot."],
  body: "Message Theodore Bunquin at GN Labs to book a free 20-minute preview: your first week of content, planned for your business, before you pay anything. We take 8 founding clients only.",
  signature: "Theodore Bunquin, GN Labs",
};
