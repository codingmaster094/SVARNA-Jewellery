export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: "Bridal" | "Styling" | "Jewellery Care" | "Gifting";
  readTime: string;
  date: string;
  author: string;
  image: string;
  featured?: boolean;
  content: string[];
}

export const BLOG_CATEGORIES = [
  "All",
  "Bridal",
  "Styling",
  "Jewellery Care",
  "Gifting",
] as const;

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "timeless-bridal-jewellery-layering-guide",
    title: "The Art of Layering Necklaces & Pendants for Modern Celebrations",
    excerpt:
      "Discover how to pair delicate pendants with statement necklaces for a balanced, regal look that feels effortlessly timeless.",
    category: "Bridal",
    readTime: "5 min read",
    date: "December 24, 2026",
    author: "Svarna Editorial",
    image: "/images/blog/layering-necklaces-pendants.jpg",
    featured: true,
    content: [
      "Modern Indian celebrations begin long before the festivities—they begin in the quiet moments when you stand before the mirror, draping silk and choosing the necklaces and pendants that will frame your most photographed memories.",
      "The secret to effortless layering lies in balance. Start with a delicate pendant that rests gracefully along the collarbone. This first layer anchors your look, frames your face, and complements your neckline without competing with intricate embroidery.",
      "Next, introduce a slightly longer statement necklace to create natural vertical depth. Leaving a subtle two-finger breathing space between each tier ensures every motif and gold link remains distinct—both in person and in photographs.",
      "When pairing necklaces and pendants, keep one unifying element—such as warm gold tones or subtle stone accents—so every layer feels intentional, cohesive, and unmistakably refined.",
    ],
  },
  {
    slug: "everyday-minimalist-rings-and-studs",
    title: "Everyday Elegance: Styling Minimalist Rings & Studs",
    excerpt:
      "From office hours to evening dinners, learn how dainty gold bands and solitaire studs elevate your daily wardrobe.",
    category: "Styling",
    readTime: "4 min read",
    date: "December 22, 2026",
    author: "Svarna Editorial",
    image: "/images/blog/minimalist-rings-studs.jpg",
    content: [
      "There is a quiet confidence in jewellery you never have to take off. While statement pieces wait for grand invitations, minimalist rings and classic studs live with you through morning chai, boardroom presentations, and spontaneous evening dinners.",
      "The art of everyday styling is all about intentional restraint. Try stacking two slim gold bands on your ring finger while keeping the rest of your hand bare—a clean, contemporary silhouette that catches the light with every gesture. Mixing finishes, such as a mirror-polished band beside a delicate pavé-set ring, adds subtle texture without feeling loud.",
      "At the ears, petite solitaire studs or luminous pearl drops frame your face with an effortless glow. They pair just as naturally with a crisp linen shirt as they do with a handloom kurta, proving that true luxury is never reserved only for special occasions.",
    ],
  },
  {
    slug: "how-to-care-for-handcrafted-jewellery",
    title: "5 Essential Tips to Keep Your Handcrafted Jewellery Sparkling",
    excerpt:
      "Simple at-home care rituals to protect the shine, polish, and longevity of your favourite Svarna pieces.",
    category: "Jewellery Care",
    readTime: "4 min read",
    date: "December 20, 2026",
    author: "Svarna Care Team",
    image: "/images/blog/jewellery-care.jpg",
    content: [
      "Every piece of handcrafted jewellery carries hours of artisan devotion—and with a few mindful rituals, its brilliance can last for generations. The golden rule is simple: your jewellery should always be the last thing you put on and the first thing you take off.",
      "Perfumes, hairsprays, and body lotions contain gentle acids and oils that can slowly cloud gemstones and dull metallic polish. Let your skincare and fragrance settle completely before clasping on your favourite necklace or sliding on your rings.",
      "When the evening ends, take thirty seconds to wipe each piece with a dry, lint-free microfiber cloth. Store necklaces, earrings, and bangles in separate velvet pouches or a compartmentalized box so delicate chains never tangle and harder stones never scratch softer gold surfaces.",
      "Finally, give your treasured pieces a rest before swimming, workouts, or household chores. A little care today keeps your Svarna keepsakes looking as radiant as the day you unboxed them.",
    ],
  },
  {
    slug: "thoughtful-jewellery-gifting-guide",
    title: "The Svarna Gifting Guide: Meaningful Pieces for Every Milestone",
    excerpt:
      "Whether it is an anniversary, birthday, or wedding blessing, find a keepsake that she will treasure forever.",
    category: "Gifting",
    readTime: "4 min read",
    date: "December 18, 2026",
    author: "Svarna Editorial",
    image: "/images/pendants/butterfly-bloom-marquise-pear-lab-grown-diamond-pendant_1.png",
    content: [
      "Flowers fade and trends pass, but a thoughtfully chosen piece of jewellery becomes a living memory. Whether you are celebrating an anniversary, a promotion, a birthday, or a wedding blessing, the best gift is one that reflects the personality of the woman wearing it.",
      "Start by noticing her everyday rhythm. If she loves understated elegance, a delicate pendant or a pair of classic diamond-accented studs will become her daily signature. If she lights up during festive gatherings, a sculpted kada or statement jhumkas will feel unforgettable.",
      "For moments that deserve an extra touch of intimacy, personalized engraving turns a timeless ring or bracelet into a one-of-a-kind heirloom—carrying a date, initials, or a quiet promise close to her skin. Every Svarna order arrives in our signature keepsake box, ready to make her unboxing moment truly magical.",
    ],
  },
  {
    slug: "choosing-the-right-necklaces-for-your-neckline",
    title: "How to Match Your Necklace to Every Neckline",
    excerpt:
      "V-necks, boat necks, and sweetheart blouses—here is your foolproof guide to picking the most flattering necklace silhouette.",
    category: "Styling",
    readTime: "5 min read",
    date: "December 15, 2026",
    author: "Svarna Editorial",
    image: "/images/necklaces/20-pointer-round-lab-grown-diamond-tennis-necklace_1.jpg",
    content: [
      "The secret to effortless jewellery styling is proportion. A well-chosen necklace echoes the geometry of your neckline rather than competing with it.",
      "For V-necklines and plunging blouses, opt for a Y-shaped lariat or a delicate pendant that naturally draws the eye downward.",
      "Sweetheart and off-shoulder necklines pair beautifully with sculpted chokers or collar necklaces, while high boat necks shine with longer, layered chains.",
    ],
  },
  {
    slug: "bridal-bangles-and-kadas-heritage-guide",
    title: "Bangles & Bracelets: Blending Tradition with Contemporary Grace",
    excerpt:
      "Explore how handcrafted bangles and sleek bracelets can be styled for both festive celebrations and everyday elegance.",
    category: "Bridal",
    readTime: "4 min read",
    date: "December 12, 2026",
    author: "Svarna Editorial",
    image: "/images/blog/bangles-and-bracelets.jpg",
    content: [
      "Bangles and bracelets have always held a special place in Indian trousseaus, symbolizing celebration, grace, and movement in every gesture.",
      "To give traditional bangles a fresh, modern edge, pair a sculpted gold bangle with two sleek, minimal bracelets on the same wrist.",
      "After the festivities, those same versatile bracelets and bangles can be worn solo with a crisp silk saree or an evening outfit for effortless sophistication.",
    ],
  },
  {
    slug: "personalized-engraving-making-jewellery-yours",
    title: "The Magic of Personalized Engraving: Jewellery That Tells Your Story",
    excerpt:
      "From initials and wedding dates to secret mantras, discover why custom engraving turns fine jewellery into an heirloom.",
    category: "Gifting",
    readTime: "3 min read",
    date: "December 09, 2026",
    author: "Svarna Editorial",
    image: "/images/blog/personalized-engraving.jpg",
    content: [
      "A piece of jewellery becomes truly priceless when it carries a personal story. Custom engraving allows you to etch a meaningful date, initials, or a short message close to the heart.",
      "Inside a ring band, an engraving remains a private reminder shared between two people. On a pendant or bracelet bar, it becomes a subtle signature of identity.",
      "At Svarna Jewellery, our artisans craft each engraving with precision so your keepsake endures for generations.",
    ],
  },
  {
    slug: "monsoon-and-humidity-jewellery-care",
    title: "Protecting Your Jewellery During Monsoon & Humid Weather",
    excerpt:
      "Humidity can dull shine faster than you think. Follow these simple storage habits to keep your collection radiant year-round.",
    category: "Jewellery Care",
    readTime: "3 min read",
    date: "December 06, 2026",
    author: "Svarna Care Team",
    image: "/images/blog/monsoon-care.jpg",
    content: [
      "Moisture in the air during monsoon months can accelerate tarnishing and leave water spots on delicate surfaces.",
      "Always ensure your jewellery is completely dry before placing it back into its box. Adding a small silica gel packet inside your storage drawer helps absorb excess humidity.",
      "Avoid storing pieces in bathrooms or near open windows, and give them a gentle buff with a soft cloth every few weeks.",
    ],
  },
  {
    slug: "statement-earrings-that-frame-your-face",
    title: "Classic Studs: Choosing the Perfect Pair for Every Occasion",
    excerpt:
      "From solitaire brilliance to pearl-accented studs, find the silhouettes that naturally highlight your face and daily style.",
    category: "Styling",
    readTime: "4 min read",
    date: "December 03, 2026",
    author: "Svarna Editorial",
    image: "/images/blog/classic-studs.jpg",
    content: [
      "Studs are the most versatile essential in any jewellery box—they sit right next to your face and catch the light with every turn.",
      "Petite solitaire studs offer clean, everyday polish for workdays and casual outings, while floral or halo-set studs bring subtle festive sparkle.",
      "Pair your favourite studs with a delicate pendant when you want a balanced, effortless look that never feels overdone.",
    ],
  },
  {
    slug: "building-a-capsule-jewellery-wardrobe",
    title: "How to Build a Timeless Capsule Jewellery Wardrobe",
    excerpt:
      "Five versatile Svarna essentials every woman should own—from everyday studs to a signature festive necklace.",
    category: "Styling",
    readTime: "5 min read",
    date: "November 29, 2026",
    author: "Svarna Editorial",
    image: "/images/blog/capsule-wardrobe.jpg",
    content: [
      "Just like a curated wardrobe, a capsule jewellery collection focuses on quality, versatility, and pieces you reach for again and again.",
      "Start with five foundational pillars: a pair of classic studs, a delicate everyday pendant, a stackable ring, a sleek bracelet or kada, and one statement festive necklace.",
      "With these timeless essentials in place, you are effortlessly prepared for everything from spontaneous coffee dates to grand family celebrations.",
    ],
  },
];
