// SERVER-ONLY. This module contains which profiles have liked the current user.
// It must never be sent to the client — the "liked you" signal
// is only ever revealed indirectly, via a mutual match.



const photo = (n) => `https://i.pravatar.cc/600?img=${n}`;

const SEED = [
  { id: "p01", name: "Aanya", age: 22, photo: photo(1), location: "IIT Bombay", bio: "Product nerd by day, amateur baker by night. Will trade cookies for book recs.", interests: ["Baking", "Startups", "Sci-fi"], likesYou: true },
  { id: "p02", name: "Rohan", age: 24, photo: photo(11), location: "Bengaluru", bio: "Weekend trekker. Ask me about the best dosa in Indiranagar.", interests: ["Trekking", "Food", "Photography"], likesYou: false },
  { id: "p03", name: "Meera", age: 21, photo: photo(5), location: "St. Stephen's College", bio: "Lit major who annotates everything. Yes, even menus.", interests: ["Poetry", "Theatre", "Chai"], likesYou: false },
  { id: "p04", name: "Kabir", age: 25, photo: photo(12), location: "Mumbai", bio: "Sound engineer. I'll make you a playlist before our second date.", interests: ["Music", "Vinyl", "Cycling"], likesYou: true },
  { id: "p05", name: "Ishita", age: 23, photo: photo(9), location: "Pune", bio: "Learning to surf, failing gracefully. Golden retriever energy.", interests: ["Surfing", "Dogs", "Yoga"], likesYou: false },
  { id: "p06", name: "Arjun", age: 26, photo: photo(13), location: "Hyderabad", bio: "Backend engineer, frontend dancer. Salsa on Thursdays.", interests: ["Salsa", "Coding", "Board games"], likesYou: false },
  { id: "p07", name: "Zoya", age: 22, photo: photo(16), location: "Ashoka University", bio: "Debater. I will argue both sides of pineapple on pizza.", interests: ["Debate", "Podcasts", "Pizza"], likesYou: false },
  { id: "p08", name: "Vihaan", age: 23, photo: photo(14), location: "BITS Pilani", bio: "Building rockets in a student club. Mostly they don't explode.", interests: ["Space", "Robotics", "Anime"], likesYou: true },
  { id: "p09", name: "Tara", age: 24, photo: photo(20), location: "Delhi", bio: "Architect who sketches strangers on the metro (with permission).", interests: ["Sketching", "Architecture", "Museums"], likesYou: false },
  { id: "p10", name: "Dev", age: 27, photo: photo(15), location: "Chennai", bio: "Filter coffee purist. Marathon in progress — currently at km 0.", interests: ["Running", "Coffee", "Cricket"], likesYou: false },
  { id: "p11", name: "Naina", age: 21, photo: photo(23), location: "NID Ahmedabad", bio: "Textile design student. My plants have names and personalities.", interests: ["Design", "Plants", "Thrifting"], likesYou: false },
  { id: "p12", name: "Aditya", age: 25, photo: photo(17), location: "Gurugram", bio: "Consultant who secretly wants to open a bookstore café.", interests: ["Books", "Coffee", "Tennis"], likesYou: true },
  { id: "p13", name: "Riya", age: 23, photo: photo(24), location: "Kolkata", bio: "Rabindrasangeet in the shower, techno at the club.", interests: ["Singing", "Techno", "Street food"], likesYou: false },
  { id: "p14", name: "Kunal", age: 24, photo: photo(18), location: "IIM Ahmedabad", bio: "Spreadsheets are my love language. Kidding. Mostly.", interests: ["Finance", "Chess", "Hiking"], likesYou: false },
  { id: "p15", name: "Sana", age: 22, photo: photo(25), location: "Jaipur", bio: "Block-printing small business owner. Ask me for a tote.", interests: ["Crafts", "Entrepreneurship", "Travel"], likesYou: false },
  { id: "p16", name: "Ishaan", age: 26, photo: photo(33), location: "Goa", bio: "Diving instructor. I've seen a manta ray and I'm not over it.", interests: ["Diving", "Ocean", "Guitar"], likesYou: true },
  { id: "p17", name: "Anika", age: 24, photo: photo(26), location: "Bengaluru", bio: "UX researcher. I'll ask 'why' five times, lovingly.", interests: ["UX", "Pottery", "Indie films"], likesYou: false },
  { id: "p18", name: "Reyansh", age: 23, photo: photo(51), location: "IIT Delhi", bio: "Competitive programmer, competitive eater. Undefeated at momos.", interests: ["Coding", "Momos", "Football"], likesYou: false },
  { id: "p19", name: "Diya", age: 21, photo: photo(29), location: "Christ University", bio: "Psychology student. Yes, I'm analysing your bio right now.", interests: ["Psychology", "Journaling", "K-dramas"], likesYou: false },
  { id: "p20", name: "Samar", age: 27, photo: photo(52), location: "Mumbai", bio: "Chef at a tiny bistro. I judge restaurants silently.", interests: ["Cooking", "Wine", "Jazz"], likesYou: false },
  { id: "p21", name: "Kiara", age: 25, photo: photo(32), location: "Chandigarh", bio: "Physio who'll fix your posture whether you like it or not.", interests: ["Fitness", "Badminton", "Travel"], likesYou: true },
  { id: "p22", name: "Neel", age: 22, photo: photo(53), location: "Manipal", bio: "Med student surviving on coffee and lo-fi beats.", interests: ["Medicine", "Lo-fi", "Gaming"], likesYou: false },
  { id: "p23", name: "Pari", age: 23, photo: photo(35), location: "Delhi University", bio: "Stand-up open-mic regular. Will workshop jokes on you.", interests: ["Comedy", "Writing", "Cats"], likesYou: false },
  { id: "p24", name: "Yash", age: 24, photo: photo(54), location: "Indore", bio: "Street-food cartographer. I have a spreadsheet of poha spots.", interests: ["Food", "Maps", "Cricket"], likesYou: false },
  { id: "p25", name: "Myra", age: 22, photo: photo(36), location: "Symbiosis Pune", bio: "Law student who quotes Brooklyn Nine-Nine in moot court.", interests: ["Law", "Sitcoms", "Swimming"], likesYou: false },
  { id: "p26", name: "Advait", age: 25, photo: photo(56), location: "Kochi", bio: "Kayaks the backwaters at sunrise. Makes a mean appam.", interests: ["Kayaking", "Cooking", "Birdwatching"], likesYou: true },
  { id: "p27", name: "Saanvi", age: 24, photo: photo(38), location: "Bengaluru", bio: "Data scientist. My model predicts we'd get along (p < 0.05).", interests: ["Data", "Climbing", "Sudoku"], likesYou: false },
  { id: "p28", name: "Aarav", age: 23, photo: photo(57), location: "NIT Trichy", bio: "Guitarist in a college band that's 'about to blow up'.", interests: ["Guitar", "Rock", "Road trips"], likesYou: false },
  { id: "p29", name: "Inaya", age: 26, photo: photo(44), location: "Lucknow", bio: "Kathak dancer and kebab connoisseur. Tunday or bust.", interests: ["Dance", "Kebabs", "History"], likesYou: false },
  { id: "p30", name: "Vivaan", age: 24, photo: photo(59), location: "Shillong", bio: "Photographer chasing fog and waterfalls in the northeast.", interests: ["Photography", "Hiking", "Music"], likesYou: false },
  { id: "p31", name: "Avni", age: 22, photo: photo(45), location: "Jadavpur University", bio: "Film club president. Strong opinions on Satyajit Ray.", interests: ["Cinema", "Adda", "Sketching"], likesYou: true },
  { id: "p32", name: "Krish", age: 25, photo: photo(60), location: "Noida", bio: "Game dev. I'll let you win at Mario Kart. Once.", interests: ["Game dev", "Mario Kart", "Pixel art"], likesYou: false },
];

/** Public profile data, safe to send to the client. */
export const PROFILES = SEED.map(({ likesYou: _hidden, ...p }) => p);

export const PROFILES_BY_ID = new Map(PROFILES.map((p) => [p.id, p]));

/** IDs of profiles that have already liked the logged-in user. Never expose directly. */
export const LIKES_USER = new Set(SEED.filter((p) => p.likesYou).map((p) => p.id));
