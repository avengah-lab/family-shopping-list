// Gives each item a little picture, so the list is quick to scan.
// "2L milk" → 🥛, "Bananas" → 🍌. Anything it doesn't know gets 🛒.
// Add your own: put the word (lower case) and its emoji in the list below.

const PICTURES = [
  // Dairy & eggs
  ['milk', '🥛'], ['cheese', '🧀'], ['butter', '🧈'], ['egg', '🥚'], ['yoghurt', '🥣'], ['yogurt', '🥣'], ['cream', '🥛'],
  // Bakery
  ['bread', '🍞'], ['loaf', '🍞'], ['bagel', '🥯'], ['croissant', '🥐'], ['wrap', '🫓'], ['pancake', '🥞'],
  // Fruit
  ['banana', '🍌'], ['apple', '🍎'], ['orange', '🍊'], ['mandarin', '🍊'], ['lemon', '🍋'], ['lime', '🍋'],
  ['grape', '🍇'], ['strawberr', '🍓'], ['blueberr', '🫐'], ['berr', '🫐'], ['pear', '🍐'], ['peach', '🍑'],
  ['mango', '🥭'], ['pineapple', '🍍'], ['watermelon', '🍉'], ['melon', '🍈'], ['kiwi', '🥝'], ['cherr', '🍒'],
  ['avocado', '🥑'], ['coconut', '🥥'],
  // Vegetables
  ['tomato', '🍅'], ['potato', '🥔'], ['kumara', '🍠'], ['sweet potato', '🍠'], ['carrot', '🥕'], ['corn', '🌽'],
  ['broccoli', '🥦'], ['lettuce', '🥬'], ['spinach', '🥬'], ['cabbage', '🥬'], ['cucumber', '🥒'], ['capsicum', '🫑'],
  ['pepper', '🫑'], ['chilli', '🌶️'], ['chili', '🌶️'], ['onion', '🧅'], ['garlic', '🧄'], ['mushroom', '🍄'],
  ['eggplant', '🍆'], ['pea', '🫛'], ['bean', '🫘'], ['ginger', '🫚'], ['salad', '🥗'],
  // Meat & fish
  ['chicken', '🍗'], ['beef', '🥩'], ['steak', '🥩'], ['mince', '🥩'], ['lamb', '🥩'], ['pork', '🥓'], ['bacon', '🥓'],
  ['ham', '🍖'], ['sausage', '🌭'], ['fish', '🐟'], ['salmon', '🐟'], ['tuna', '🐟'], ['prawn', '🦐'], ['shrimp', '🦐'],
  // Pantry
  ['rice', '🍚'], ['pasta', '🍝'], ['spaghetti', '🍝'], ['noodle', '🍜'], ['flour', '🌾'], ['sugar', '🧂'],
  ['salt', '🧂'], ['oil', '🫒'], ['olive', '🫒'], ['honey', '🍯'], ['jam', '🍓'], ['peanut', '🥜'], ['nut', '🥜'],
  ['cereal', '🥣'], ['oat', '🥣'], ['soup', '🥫'], ['can', '🥫'], ['tin', '🥫'], ['sauce', '🥫'], ['spice', '🧂'],
  ['chocolate', '🍫'], ['biscuit', '🍪'], ['cookie', '🍪'], ['chips', '🍟'], ['crisps', '🥔'], ['popcorn', '🍿'],
  ['lolly', '🍬'], ['lollies', '🍬'], ['candy', '🍬'], ['ice cream', '🍨'], ['cake', '🎂'], ['pizza', '🍕'],
  // Drinks
  ['coffee', '☕'], ['tea', '🍵'], ['juice', '🧃'], ['water', '💧'], ['soda', '🥤'], ['coke', '🥤'], ['lemonade', '🥤'],
  ['wine', '🍷'], ['beer', '🍺'],
  // Household
  ['toilet', '🧻'], ['paper towel', '🧻'], ['tissue', '🤧'], ['soap', '🧼'], ['shampoo', '🧴'], ['conditioner', '🧴'],
  ['detergent', '🫧'], ['laundry', '🫧'], ['dishwash', '🍽️'], ['sponge', '🧽'], ['toothpaste', '🪥'],
  ['toothbrush', '🪥'], ['bin bag', '🗑️'], ['rubbish', '🗑️'], ['foil', '📜'], ['battery', '🔋'], ['batteries', '🔋'],
  ['nappies', '👶'], ['nappy', '👶'], ['dog', '🐶'], ['cat', '🐱'], ['flower', '💐'],
];

export function pictureFor(name) {
  const words = name.toLowerCase();
  // Longest matches first, so "ice cream" wins over "cream".
  for (const [word, emoji] of [...PICTURES].sort((a, b) => b[0].length - a[0].length)) {
    if (words.includes(word)) return emoji;
  }
  return '🛒';
}

// Each person gets their own colour, worked out from their name,
// so "Mum" is always the same colour on every phone.
const PERSON_COLOURS = ['#ff6b6b', '#ff9f1c', '#2ec4b6', '#7b61ff', '#ff4fa3', '#1fa2ff', '#43b929', '#f4b400'];

export function colourFor(person) {
  let n = 0;
  for (const ch of person) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return PERSON_COLOURS[n % PERSON_COLOURS.length];
}
