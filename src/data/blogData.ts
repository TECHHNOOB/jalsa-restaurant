export interface BlogAuthor {
  name: string;
  role: string;
  avatar: string;
  bio: string;
}

export interface BlogPost {
  id: number | string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  categories: string[];
  tags: string[];
  date: string;
  formattedDate: string;
  modifiedDate: string;
  readTime: string;
  author: BlogAuthor;
  featured?: boolean;
  isFallback?: boolean;
}

/**
 * Curated local fallback cover images from verified Jalsa Restaurant assets.
 */
export const BLOG_FALLBACK_IMAGES: string[] = [
  '/assets/IMG_4389-1-scaled.jpg',
  '/assets/20240529_181054-01.jpeg',
  '/assets/rajasthani-ker-sangri-dish-by-jalsa-udaipur.png',
  '/assets/paneer-jalsa-special.png',
  '/assets/2023-12-28.jpg',
  '/assets/IMG_20230126_102605_666.jpg',
];

const DEFAULT_AUTHOR: BlogAuthor = {
  name: 'Meera Rathore',
  role: 'Culinary Storyteller · Jalsa Restaurant',
  avatar: '/assets/cropped-Jalsa-2-180x180.png',
  bio: 'Chronicles of pure vegetarian Mewari recipes, lakeside sunsets, and unhurried evenings from our rooftop terrace overlooking Lake Pichola in Old Udaipur.',
};

const CHEF_AUTHOR: BlogAuthor = {
  name: 'Chef Govind Sharma',
  role: 'Head Chef · Mewari Kitchen',
  avatar: '/assets/cropped-Jalsa-2-180x180.png',
  bio: 'Guardian of Jalsa’s 100% pure vegetarian and Jain kitchen, blending generations-old Rajasthani spice traditions with fresh seasonal produce.',
};

/**
 * Rich sample blog posts tailored to Jalsa Restaurant.
 * Served immediately while background sync checks WordPress, and used as a graceful fallback.
 */
export const SAMPLE_BLOG_POSTS: BlogPost[] = [
  {
    id: 'sample-1',
    slug: 'golden-hour-rooftop-dining-lake-pichola-udaipur',
    title: 'Golden Hour Over Lake Pichola: Why Sunset Is the Best Time to Dine at Jalsa',
    excerpt:
      'Discover how the shifting twilight behind the Aravalli hills and Monsoon Palace transforms an evening meal on our Purohit Ji Ka Khurra terrace into a serene Udaipur ritual.',
    coverImage: '/assets/IMG_4389-1-scaled.jpg',
    category: 'Rooftop Dining',
    categories: ['Rooftop Dining', 'Udaipur Heritage'],
    tags: ['Lake Pichola', 'Sunset Dining', 'Rooftop Terrace', 'Udaipur'],
    date: '2026-11-24T17:30:00',
    formattedDate: 'November 24, 2026',
    modifiedDate: '2026-11-24T17:30:00',
    readTime: '4 min read',
    featured: true,
    isFallback: true,
    author: DEFAULT_AUTHOR,
    content: `
      <p>Just after five in the afternoon, Old Udaipur begins to exhale. Along the quiet stone lanes of Purohit Ji Ka Khurra, footsteps slow down, temple bells drift from the ghats, and the rooftop terrace at <strong>Jalsa Restaurant</strong> catches the first amber ribbons of sunset over Lake Pichola.</p>
      <p>Unlike crowded thoroughfares near the main palace gates, our terrace opens outward toward calm water and the silhouette of Sajjangarh Monsoon Palace perched high on the Aravalli ridge. Guests arrive early for masala chai and crisp starters, staying well past dusk as the skyline turns indigo and golden reflections shimmer across the lake.</p>

      <h2>The Magic of the 5:30 PM Seating</h2>
      <p>Every hour on the rooftop carries its own temperament, yet golden hour remains our guests' most cherished ritual. Within forty minutes, the sky shifts from bright desert gold to rose quartz, and finally to deep midnight blue dotted with heritage lanterns.</p>
      <ul>
        <li><strong>5:15 PM – Arrival &amp; Cool Lake Breeze:</strong> Settle into a railing table while the afternoon warmth gently fades.</li>
        <li><strong>5:45 PM – Crisp Starters &amp; Chai:</strong> Pair smoky Tandoori Paneer Tikka or Jalsa Paneer 65 with freshly brewed ginger cardamom chai.</li>
        <li><strong>6:30 PM – Lanterns &amp; Main Course:</strong> As warm jharokha lights glow across the terrace, slow-simmered Mewari curries and hot tandoori rotis arrive at your table.</li>
      </ul>

      <blockquote>
        “You come to Udaipur for the palaces, yet it is the quiet hour watching dusk settle over Lake Pichola with warm food on the table that stays with you longest.”
      </blockquote>

      <img src="/assets/20240529_181054-01.jpeg" alt="Sunset over Lake Pichola and glowing sandstone jharokhas at Jalsa Restaurant" />

      <h3>Pure Vegetarian Craft Meets Unhurried Hospitality</h3>
      <p>A remarkable view should never outshine what lands on your plate. Every dish served on our rooftop emerges from a 100% pure vegetarian kitchen dedicated to honest ingredients, hand-ground spices, and dedicated Jain preparations upon request.</p>
      <p>Whether you are celebrating an anniversary, gathering with multi-generational family, or simply unwinding after a day wandering Udaipur's heritage quarters, reserve a sunset terrace table just before five and let the lake set your pace.</p>
    `,
  },
  {
    id: 'sample-2',
    slug: 'story-behind-authentic-rajasthani-ker-sangri-mewar',
    title: 'From Desert Roots to Royal Plates: The Craft of Authentic Rajasthani Ker Sangri',
    excerpt:
      'How wild desert berries and slender sangri pods became one of Rajasthan’s most treasured vegetarian delicacies—and how our kitchen prepares it the traditional Mewari way.',
    coverImage: '/assets/rajasthani-ker-sangri-dish-by-jalsa-udaipur.png',
    category: 'Culinary Heritage',
    categories: ['Culinary Heritage', 'Pure Veg Recipes'],
    tags: ['Ker Sangri', 'Rajasthani Cuisine', 'Mewari Kitchen', 'Pure Vegetarian'],
    date: '2026-11-12T12:00:00',
    formattedDate: 'November 12, 2026',
    modifiedDate: '2026-11-12T12:00:00',
    readTime: '5 min read',
    isFallback: true,
    author: CHEF_AUTHOR,
    content: `
      <p>Long before year-round cold chains reached the arid stretches of Rajasthan, desert kitchens mastered the art of turning sun-dried botanicals into feasts worthy of royal courts. Few dishes capture that ingenuity better than <strong>Rajasthani Ker Sangri</strong>.</p>
      <p>At Jalsa Restaurant, Ker Sangri remains one of our most requested signature dishes—not because it relies on heavy cream, but because every spoonful carries tartness, gentle heat, and earthy depth rooted in Mewari heritage.</p>

      <h2>Understanding the Ingredients</h2>
      <p><em>Ker</em> are wild, tangy caper-like desert berries harvested before they ripen, while <em>sangri</em> are slender pods from the resilient Khejri tree. Sun-dried naturally, both ingredients must be patiently rehydrated before cooking.</p>
      <ul>
        <li><strong>Overnight Soaking &amp; Rinsing:</strong> Restores tenderness while softening natural bitterness without losing crunch.</li>
        <li><strong>Whole Spice Tempering:</strong> Mustard oil or pure ghee infused with cumin, asafoetida, whole red Mathania chillies, and fennel seeds.</li>
        <li><strong>Tangy Balance:</strong> Finished with amchur (dried mango powder), toasted raisins, and subtle notes of coriander for a bright, lingering finish.</li>
      </ul>

      <img src="/assets/paneer-jalsa-special.png" alt="Signature pure vegetarian Rajasthani curries prepared at Jalsa Udaipur" />

      <h3>What to Pair With Ker Sangri</h3>
      <p>While Ker Sangri pairs effortlessly with crisp phulkas, our chefs recommend ordering freshly patted <strong>Bajra Roti</strong> brushed with desi ghee, alongside cooling pudina raita and Dal Fry. The nutty warmth of pearl millet softens the lively desert spices, creating a comforting balance guests remember long after leaving Udaipur.</p>
    `,
  },
  {
    id: 'sample-3',
    slug: 'jain-and-pure-vegetarian-dining-guide-old-udaipur',
    title: 'A Traveler’s Guide to 100% Pure Vegetarian & Jain Dining in Old Udaipur',
    excerpt:
      'Navigating Udaipur’s historic lanes for strictly vegetarian, hygienic, and customizable Jain meals without sacrificing atmosphere or authentic local flavor.',
    coverImage: '/assets/paneer-jalsa-special.png',
    category: 'Dining Guides',
    categories: ['Dining Guides', 'Pure Veg Recipes'],
    tags: ['Jain Food', 'Pure Veg Udaipur', 'Family Dining', 'Travel Guide'],
    date: '2026-10-28T11:15:00',
    formattedDate: 'October 28, 2026',
    modifiedDate: '2026-10-28T11:15:00',
    readTime: '4 min read',
    isFallback: true,
    author: DEFAULT_AUTHOR,
    content: `
      <p>For families and travelers seeking strictly vegetarian or Jain dining in Udaipur, finding a restaurant that offers complete kitchen integrity alongside panoramic lake views can feel surprisingly rare. Many lakeside rooftops divide their kitchens across diverse menus, leaving pure vegetarian guests cautious.</p>
      <p>That promise of peace of mind is why <strong>Jalsa Restaurant</strong> operates a dedicated <strong>100% Pure Vegetarian kitchen</strong>—every day, across every meal.</p>

      <h2>What Pure Vegetarian Integrity Means in Our Kitchen</h2>
      <p>From morning lunch service at 10:00 AM until our final starlit dinner orders at 11:00 PM, our cookware, prep counters, and pantry remain exclusively vegetarian. For guests observing Jain dietary traditions, our chefs prepare dedicated dishes completely free of onion, garlic, and root vegetables.</p>

      <h3>Guest-Favorite Jain &amp; Pure Veg Selections</h3>
      <ul>
        <li><strong>Paneer Jalsa Special:</strong> Fresh cottage cheese simmered in a velvety spiced cashew-tomato gravy tailored to mild or classic spice preferences.</li>
        <li><strong>Rajasthani Gutta Curry:</strong> Steamed gram-flour dumplings cooked in a vibrant yogurt and aromatic spice base—available in pure Jain style on request.</li>
        <li><strong>Crispy Hara Bhara Kabab:</strong> Garden peas and spinach patties crisped to golden perfection, served with fresh mint chutney.</li>
        <li><strong>Fresh Continental &amp; Comfort Classics:</strong> Creamy Penne Alfredo and crisp stone-baked starters for younger travelers or lighter evenings.</li>
      </ul>

      <blockquote>
        “Simply mention your Jain or mild-spice preference when reserving your table or speaking with your server—our chefs prepare your order fresh from scratch.”
      </blockquote>

      <p>Nestled quietly near Chandpole at 302, Purohit Ji Ka Khurra, Jalsa welcomes solo explorers, couples, and multi-generational family groups looking for warmth, cleanliness, and unforgettable Lake Pichola views.</p>
    `,
  },
  {
    id: 'sample-4',
    slug: 'planning-intimate-celebrations-starlit-udaipur-terrace',
    title: 'Candlelit Evenings & Starlit Gatherings: Hosting Special Moments at Jalsa',
    excerpt:
      'From surprise anniversary dinners overlooking the shimmering lake to joyful family birthdays under heritage lanterns, discover how we host intimate Udaipur celebrations.',
    coverImage: '/assets/2023-12-28.jpg',
    category: 'Celebrations',
    categories: ['Celebrations', 'Rooftop Dining'],
    tags: ['Anniversary Dinner', 'Birthdays', 'Family Gathering', 'Starlit Dining'],
    date: '2026-10-14T19:00:00',
    formattedDate: 'October 14, 2026',
    modifiedDate: '2026-10-14T19:00:00',
    readTime: '3 min read',
    isFallback: true,
    author: DEFAULT_AUTHOR,
    content: `
      <p>When night falls across Lake Pichola, the bustling rhythm of Udaipur softens into shimmering reflections and cool evening air. Along our multi-tiered rooftop terrace, warm lanterns cast a gentle amber glow over carved sandstone jharokhas—creating a naturally intimate stage for life's meaningful milestones.</p>

      <h2>Designing an Effortless Celebration</h2>
      <p>Whether you are planning a quiet anniversary dinner for two at the sunset railing or welcoming fifteen relatives for a joyful family reunion, great celebrations feel relaxed rather than rushed.</p>
      <ul>
        <li><strong>Prime Sunset Railing Seating:</strong> Reserve early for unobstructed views of the Monsoon Palace and glowing city lights across the water.</li>
        <li><strong>Custom Pure Veg &amp; Jain Spreads:</strong> Curate shared tandoori platters, Mewari classics, and sweet finishes tailored to every guest at the table.</li>
        <li><strong>Warm Personal Touches:</strong> Let our team know if you are marking a birthday, proposal, or family milestone so we can prepare your table thoughtfully.</li>
      </ul>

      <img src="/assets/2022-03-22.jpg" alt="Families celebrating evening dinner on Jalsa Udaipur rooftop terrace" />

      <h3>Reserve Ahead for Evening Gatherings</h3>
      <p>Golden hour and 7:30 PM–9:00 PM dinner slots fill quickly, especially between October and March. Share your preferred seating area, guest count, and occasion through our reservation form, and our hospitality team will ensure your evening unfolds seamlessly.</p>
    `,
  },
];
