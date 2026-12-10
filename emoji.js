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
  ['salt', '🧂'], ['oil', '🫒'], ['olive', '🫒'], ['honey', '🍯'], ['jam', '🍓'], ['peanut', '🥜'], ['peanut butter', '🥜'], ['pecan', '🥜'], ['almond', '🥜'], ['nut', '🥜'],
  ['cereal', '🥣'], ['oat', '🥣'], ['soup', '🥫'], ['can', '🥫'], ['tin', '🥫'], ['sauce', '🥫'], ['spice', '🧂'],
  ['chocolate', '🍫'], ['biscuit', '🍪'], ['cookie', '🍪'], ['chips', '🍟'], ['crisps', '🥔'], ['popcorn', '🍿'],
  ['lolly', '🍬'], ['lollies', '🍬'], ['candy', '🍬'], ['ice cream', '🍨'], ['cake', '🎂'], ['pizza', '🍕'],
  // Drinks
  ['coffee', '☕'], ['tea', '🍵'], ['juice', '🧃'], ['water', '💧'], ['soda', '🥤'], ['coke', '🥤'], ['lemonade', '🥤'],
  ['wine', '🍷'], ['beer', '🍺'], ['drink', '🥤'], ['snack', '🍿'], ['food', '🍽️'],
  // Household
  ['toilet', '🧻'], ['paper towel', '🧻'], ['tissue', '🤧'], ['soap', '🧼'], ['shampoo', '🧴'], ['conditioner', '🧴'],
  ['detergent', '🫧'], ['laundry', '🫧'], ['dishwash', '🍽️'], ['sponge', '🧽'], ['toothpaste', '🪥'],
  ['toothbrush', '🪥'], ['bin bag', '🗑️'], ['rubbish', '🗑️'], ['foil', '📜'], ['tinfoil', '📜'], ['battery', '🔋'], ['batteries', '🔋'],
  ['nappies', '👶'], ['nappy', '👶'], ['dog', '🐶'], ['cat', '🐱'], ['flower', '💐'],
  ['wash', '🧼'], ['hand soap', '🧼'], ['sanitiser', '🧼'], ['sanitizer', '🧼'], ['mouthwash', '🪥'], ['floss', '🪥'],
  ['deodorant', '🧴'], ['lotion', '🧴'], ['moisturiser', '🧴'], ['sunscreen', '🧴'], ['body wash', '🧴'],
  ['bleach', '🧴'], ['spray', '🧴'], ['cleaner', '🧽'], ['cloth', '🧽'], ['wipes', '🧻'], ['napkin', '🧻'],
  ['razor', '🪒'], ['plaster', '🩹'], ['bandaid', '🩹'], ['medicine', '💊'], ['panadol', '💊'], ['vitamin', '💊'],
  ['paper', '📄'], ['baking paper', '📜'], ['glad wrap', '📜'], ['cling', '📜'], ['plastic wrap', '📜'],
  ['bag', '🛍️'], ['zip lock', '🛍️'], ['ziploc', '🛍️'], ['box', '📦'], ['tape', '📦'],
  ['candle', '🕯️'], ['light bulb', '💡'], ['bulb', '💡'], ['match', '🔥'], ['lighter', '🔥'],
  ['can opener', '🔧'], ['opener', '🔧'], ['knife', '🔪'], ['spoon', '🥄'], ['fork', '🍴'], ['cutlery', '🍴'],
  ['plate', '🍽️'], ['bowl', '🥣'], ['cup', '🥤'], ['straw', '🥤'], ['glove', '🧤'],
  ['shoe', '👟'], ['sock', '🧦'], ['shirt', '👕'], ['pants', '👖'], ['jeans', '👖'], ['undies', '🩲'], ['hat', '🧢'],
  ['pen', '🖊️'], ['pencil', '✏️'], ['notebook', '📓'], ['card', '💌'], ['gift', '🎁'], ['present', '🎁'],
  ['ice', '🧊'], ['muffin', '🧁'], ['cupcake', '🧁'], ['donut', '🍩'], ['doughnut', '🍩'], ['pie', '🥧'],
];

// Longest words first, so "ice cream" wins over "cream" and "baking paper" over "paper".
const LONGEST_FIRST = [...PICTURES].sort((a, b) => b[0].length - a[0].length);

export function pictureFor(name) {
  const text = name.toLowerCase();
  // First look for a word at the start of a word, so "can" matches "can of beans"
  // but not "pecans", and "ice" matches "ice" but not "rice".
  for (const [word, emoji] of LONGEST_FIRST) {
    if (startsAWord(text, word)) return emoji;
  }
  // Then allow longer words inside other words, like "berr" in "blackberries".
  for (const [word, emoji] of LONGEST_FIRST) {
    if (word.length >= 4 && text.includes(word)) return emoji;
  }
  return '🛒';
}

function startsAWord(text, word) {
  for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + 1)) {
    if (at === 0 || !/[a-z]/.test(text[at - 1])) return true;
  }
  return false;
}

// Each person gets their own colour, worked out from their name,
// so "Mum" is always the same colour on every phone.
const PERSON_COLOURS = ['#ff6b6b', '#ff9f1c', '#2ec4b6', '#7b61ff', '#ff4fa3', '#1fa2ff', '#43b929', '#f4b400'];

export function colourFor(person) {
  let n = 0;
  for (const ch of person) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return PERSON_COLOURS[n % PERSON_COLOURS.length];
}
