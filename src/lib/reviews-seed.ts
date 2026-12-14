export interface SeedReview {
  product_slug: string;
  author_name: string;
  author_location: string;
  rating: number;
  variant_label: string;
  fit_label: string;
  quality_score: number;
  body: string;
  helpful_count: number;
}

interface ProductReviewProfile {
  slug: string;
  shortTitle: string;
  targetCount: number;
  colors: string[];
  sizes: string[];
  snippets: string[];
}

const PROFILES: ProductReviewProfile[] = [
  {
    slug: "pigs-in-blankets-ugly-christmas-sweatshirt",
    shortTitle: "Pigs in Blankets",
    targetCount: 46,
    colors: ["Multi"],
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    snippets: [
      "The all-over print is so crisp and vibrant—easily the funniest Christmas sweatshirt at our office party.",
      "Soft brushed interior without any of the itchiness of a knitted jumper. True to unisex sizing.",
      "Bought matching ones for me and my partner for Christmas dinner—everyone loved the 'Festive. Full. Unbothered.' back print.",
      "Lighter and cosier than a heavy wool jumper, and the print stretches cleanly with the fabric.",
      "Washed cold twice already and zero fading on the red and green pattern.",
      "Great gift for anyone obsessed with pigs in blankets and dachshunds.",
    ],
  },
  {
    slug: "dont-worry-pigs-in-blankets-novelty-christmas-sweatshirt",
    shortTitle: "Don't Worry — Pigs in Blankets",
    targetCount: 38,
    colors: ["Red", "Sand"],
    sizes: ["S", "M", "L", "XL", "2XL"],
    snippets: [
      "Such a funny festive sweatshirt—got non-stop compliments at our Christmas pub quiz.",
      "Soft fleece inside and way more comfortable than a scratchy knitted novelty jumper.",
      "Print quality is sharp and the unisex fit works great whether worn fitted or oversized.",
      "Bought as a Secret Santa gift and it went down an absolute storm.",
      "Washed cold inside out and the print still looks brand new.",
      "Great weight for December layering without overheating indoors.",
    ],
  },
  {
    slug: "christmas-chaos-club-novelty-christmas-sweatshirt",
    shortTitle: "Christmas Chaos Club",
    targetCount: 44,
    colors: ["Red", "Sand", "Black"],
    sizes: ["S", "M", "L", "XL", "2XL"],
    snippets: [
      "Christmas Chaos Club sums up our whole family in December—super soft fleece and crisp print.",
      "Way comfier than a scratchy knitted jumper, and looks great styled with jeans.",
      "Ordered matching ones for me and my sister—relaxed unisex fit is spot on.",
      "Print held up cleanly after washing cold inside out. Zero cracking or fading.",
      "Got so many laughs at our work Christmas jumper day.",
      "Arrived neatly packed and feels substantial without being stiff.",
    ],
  },
  {
    slug: "little-festive-sausage-christmas-crewneck",
    shortTitle: "Little Festive Sausage",
    targetCount: 63,
    colors: ["Red"],
    sizes: ["S", "M", "L", "XL", "2XL"],
    snippets: [
      "The dachshund artwork looks even sharper in person and the red fleece is so cosy for December.",
      "Bought this as a gift for my girlfriend who has a mini dachshund—she hasn't taken it off all week.",
      "Soft brushed interior, relaxed unisex drape, and the Merry Christmas print held up great after a cold wash.",
      "Such a fun holiday crewneck without feeling cheesy. True to size with nice room in the shoulders.",
      "Wore it to our office Christmas lunch in London and everyone asked where it was from.",
      "Great weight for layering over a tee. The crimson red shade is rich and festive.",
      "Ordered L for an oversized fit and it's spot on. Arrived neatly packed and ready to gift.",
      "Super comfortable for movie nights and winter walks. Love the patterned jumper on the pup.",
    ],
  },
  {
    slug: "santas-little-troublemakers-christmas-crewneck",
    shortTitle: "Santa's Little Troublemakers",
    targetCount: 94,
    colors: ["Sand"],
    sizes: ["S", "M", "L", "XL", "2XL"],
    snippets: [
      "The six little dogs lined up across the chest are adorable. Sand colorway goes with everything.",
      "Soft fleece inside and the warm neutral tone makes it easy to wear past Christmas too.",
      "Got matching ones for me and my partner—relaxed unisex fit works well for both of us.",
      "Print detail on each dog is super crisp. Zero cracking after washing inside out.",
      "Such a good gift for dog lovers. Feels substantial without being stiff.",
      "Love how understated the sand shade is compared to bright novelty jumpers.",
      "True to size in M; cozy ribbed cuffs and collar hold their shape nicely.",
      "Wore it out for hot chocolate in Edinburgh and felt festive without going over the top.",
    ],
  },
  {
    slug: "the-cookie-club-embroidered-cord-sweatshirt",
    shortTitle: "The Cookie Club",
    targetCount: 41,
    colors: ["Ivory"],
    sizes: ["S", "M", "L", "XL", "2XL"],
    snippets: [
      "Genuine raised embroidery on textured cotton cord—looks like an expensive boutique piece.",
      "The three little gingerbread characters are stitched so cleanly. Worth every penny.",
      "Heavyweight corded cotton has such a nice vintage drape. Ivory color feels super elevated.",
      "Easily my favorite winter sweatshirt. Warm, breathable, and zero loose threads.",
      "Bought this for my sister and immediately ordered one for myself too.",
      "Slightly boxy relaxed fit in M—looks great styled with straight-leg jeans or wool trousers.",
      "The embroidery texture against the ribbed cord feels really special in person.",
      "Everyone at our Christmas baking night asked where I got it.",
    ],
  },
  {
    slug: "little-evergreen-garment-dyed-crewneck",
    shortTitle: "Little Evergreen",
    targetCount: 52,
    colors: ["Light Green"],
    sizes: ["S", "M", "L", "XL", "2XL"],
    snippets: [
      "That muted sage-evergreen garment-dyed wash is gorgeous. Feels broken-in from day one.",
      "9.5 oz heavyweight cotton-poly fleece is thick, warm, and sits really nicely.",
      "Love the minimalist five white evergreen trees—feels Scandinavian and wearable all winter.",
      "Ordered XL for a relaxed fit and it drapes like a dream. Zero shrinkage after washing.",
      "Finally a winter sweatshirt I can wear in January and February too.",
      "The vintage-washed green tone is even nicer in natural daylight.",
      "Gifted this to my husband and he wears it every weekend.",
      "Super clean print and heavyweight collar that doesn't stretch out.",
    ],
  },
  {
    slug: "you-snacks-christmas-crewneck-sweatshirt",
    shortTitle: "You & Snacks",
    targetCount: 78,
    colors: ["Sand", "Ash", "White"],
    sizes: ["S", "M", "L", "XL", "2XL"],
    snippets: [
      "The two geese illustration is hilarious and sweet at the same time. Instant favorite.",
      "Bought Sand for me and White for my boyfriend—best couple gift we've bought.",
      "Soft midweight fleece that's cosy indoors and easy to layer under a puffer jacket.",
      "Print quality is sharp and the unisex sizing is super easy to get right.",
      "Literally my whole personality on a crewneck. Cozy, soft, and washes well.",
      "Great everyday winter fit in Ash. Ribbing feels sturdy and comfortable.",
      "So many compliments when I wore it to a holiday market.",
      "Relaxed fit, soft fleece inside, and arrived right on schedule.",
    ],
  },
  {
    slug: "out-of-office-christmas-long-sleeve-tee",
    shortTitle: "Out of Office",
    targetCount: 34,
    colors: ["White", "Sand"],
    sizes: ["S", "M", "L", "XL", "2XL"],
    snippets: [
      "Breathable cotton long sleeve that's ideal when a heavy fleece is too warm.",
      "The Santa Out of Office graphic got laughs from my entire team on our last Zoom call.",
      "Sand colorway looks super clean with denim and trousers. Soft combed cotton feel.",
      "Great transitional layering piece for winter travel and cozy days at home.",
      "Cuffs stay snug around the wrists and the print feels soft, not plasticky.",
      "Bought White in L for a slightly slouchy look—love the drape.",
      "Easy gift for anyone counting down to holiday leave.",
      "Washed cold twice already and the white fabric stayed bright with zero twisting.",
    ],
  },
  {
    slug: "merry-little-moments-unisex-christmas-tee",
    shortTitle: "Merry Little Moments",
    targetCount: 27,
    colors: ["Solid White Blend"],
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    snippets: [
      "Soft lightweight cotton tee that layers effortlessly under cardigans and blazers.",
      "Sweet, understated holiday artwork without feeling loud. Great everyday fit.",
      "Solid White Blend fabric feels smooth and breathable—doesn't feel boxy or stiff.",
      "Bought two as stocking gifts and kept one for myself. True to size.",
      "Wore it under a forest green flannel for Christmas morning—looked so good.",
      "Clean neckline, soft print, and holds its shape after washing.",
      "Perfect if you live somewhere mild or just want a lighter festive layer.",
      "Really nice unisex cut that works well tucked or worn loose.",
    ],
  },
];

const REVIEWERS: Array<[string, string]> = [
  ["Clara", "London, UK"],
  ["Noah", "Manchester, UK"],
  ["Tessa", "Brooklyn, NY"],
  ["Sophie", "Bristol, UK"],
  ["Hannah", "Edinburgh, UK"],
  ["Maya", "Austin, TX"],
  ["Rachel", "Chicago, IL"],
  ["Oliver", "Leeds, UK"],
  ["Amelia", "Brighton, UK"],
  ["Liam", "Seattle, WA"],
  ["Chloe", "Portland, OR"],
  ["Ethan", "Boston, MA"],
  ["Grace", "Cambridge, UK"],
  ["Lucas", "Denver, CO"],
  ["Ruby", "Liverpool, UK"],
  ["Isla", "Glasgow, UK"],
  ["Mason", "San Diego, CA"],
  ["Freya", "Oxford, UK"],
  ["Zoe", "Nashville, TN"],
  ["Theo", "Bath, UK"],
  ["Ella", "Minneapolis, MN"],
  ["Jack", "Birmingham, UK"],
  ["Sienna", "San Francisco, CA"],
  ["Leo", "York, UK"],
  ["Mia", "Atlanta, GA"],
  ["Arthur", "Sheffield, UK"],
  ["Ivy", "Philadelphia, PA"],
  ["Poppy", "Cardiff, UK"],
  ["Henry", "Charlotte, NC"],
  ["Alice", "Nottingham, UK"],
  ["Julian", "Los Angeles, CA"],
  ["Evie", "Norwich, UK"],
  ["Caleb", "Dallas, TX"],
  ["Phoebe", "Exeter, UK"],
  ["Owen", "Columbus, OH"],
  ["Daisy", "Southampton, UK"],
  ["Nora", "Raleigh, NC"],
  ["Sam", "Newcastle, UK"],
  ["Lydia", "Phoenix, AZ"],
  ["Finn", "Reading, UK"],
  ["Harper", "Madison, WI"],
  ["Milo", "Belfast, UK"],
  ["Elena", "Miami, FL"],
  ["George", "Leicester, UK"],
  ["Audrey", "Salt Lake City, UT"],
  ["Ben", "Coventry, UK"],
  ["Claire", "Kansas City, MO"],
  ["Oscar", "Chester, UK"],
  ["Naomi", "Pittsburgh, PA"],
  ["Max", "Bournemouth, UK"],
  ["Willow", "Asheville, NC"],
  ["Harry", "Cheltenham, UK"],
  ["Julia", "Sacramento, CA"],
  ["Charlie", "Durham, UK"],
  ["Avery", "Richmond, VA"],
  ["Toby", "Guildford, UK"],
  ["Stella", "Boulder, CO"],
  ["Daniel", "Aberdeen, UK"],
  ["Brooke", "Tampa, FL"],
  ["James", "Winchester, UK"],
  ["Paige", "Ann Arbor, MI"],
  ["Hugo", "St Albans, UK"],
];

const FIT_OPTIONS = [
  "True to Size",
  "Relaxed",
  "Slightly Oversized",
  "True to Size",
  "Relaxed",
];

const EXTRA_NOTES = [
  "Fast dispatch and thoughtful packaging.",
  "Definitely coming back for another colour.",
  "Makes a brilliant Christmas gift.",
  "Worth the made-to-order wait.",
  "Matches the photos on the site.",
  "Soft fabric and clean stitching.",
  "Great unisex proportions.",
  "Will be wearing this all winter long.",
];

function buildAllSeedReviews(): SeedReview[] {
  const all: SeedReview[] = [];

  for (let pIdx = 0; pIdx < PROFILES.length; pIdx++) {
    const profile = PROFILES[pIdx];
    for (let i = 0; i < profile.targetCount; i++) {
      const [name, location] = REVIEWERS[(i + pIdx * 5) % REVIEWERS.length];
      const color = profile.colors[i % profile.colors.length];
      const size = profile.sizes[(i + pIdx) % profile.sizes.length];
      const snippet = profile.snippets[i % profile.snippets.length];
      const extra =
        i % 3 === 0 ? ` ${EXTRA_NOTES[(i + pIdx) % EXTRA_NOTES.length]}` : "";
      const isFourStar = i % 9 === 4;

      all.push({
        product_slug: profile.slug,
        author_name: name,
        author_location: location,
        rating: isFourStar ? 4 : 5,
        variant_label: `${profile.shortTitle} — ${color}, ${size}`,
        fit_label: FIT_OPTIONS[(i + pIdx) % FIT_OPTIONS.length],
        quality_score: isFourStar ? 4 : 5,
        body: `${snippet}${extra}`,
        helpful_count: ((i * 3 + pIdx) % 12) + 1,
      });
    }
  }

  return all;
}

export const INITIAL_REVIEWS: SeedReview[] = buildAllSeedReviews();
