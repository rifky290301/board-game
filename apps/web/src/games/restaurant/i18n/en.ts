import type { RuleErrorCode, Strike } from "@kj/game/restaurant";
import type { RestaurantDictionary } from "./id";

function money(amount: number): string {
  if (amount === 0) return "Rp0";
  return amount < 1000 ? `Rp${amount}k` : `Rp${(amount / 1000).toLocaleString("en")}m`;
}

const ingredients: RestaurantDictionary["ingredients"] = {
  rice: "rice",
  noodles: "noodles",
  flour: "flour",
  cassava: "cassava",
  sago: "sago",
  coconut: "coconut",
  peanut: "peanuts",
  tomato: "tomato",
  chilli: "chilli",
  jackfruit: "jackfruit",
  onion: "shallots",
  turmeric: "turmeric",
  lemongrass: "lemon\u00adgrass",
  greens: "greens",
  sprouts: "bean sprouts",
  beef: "beef",
  chicken: "chicken",
  goat: "goat",
  fish: "fish",
  shrimp: "shrimp",
  egg: "eggs",
  tofu: "tofu",
  coconutMilk: "coconut milk",
  sweetSoy: "sweet soy",
  magicSpice: "magic spice",
  nutmeg: "nutmeg",
  tempeh: "tempeh",
  sambal: "sambal",
  luwakCoffee: "luwak coffee",
};

function strike(what: Strike): string {
  switch (what.type) {
    case "steal":
      return `take your ${ingredients[what.ingredient]}`;
    case "monopoly":
      return `take all your ${ingredients[what.ingredient]}`;
    case "requisition":
      return `buy your ${ingredients[what.ingredient]} for Rp100k`;
    case "spoil":
      return `make you throw away ${ingredients[what.ingredient]}`;
    case "toll":
      return `charge you ${money(what.amount)} for parking`;
    case "robbery":
      return "take half of your money";
    case "contamination":
      return "break your fridge: 1 bag of garbage and 1 ingredient lost";
    case "inspector":
      return "charge you Rp100k for each bag of garbage";
    case "closure":
      return "close your restaurant today";
    case "critic":
      return "take 1 point off you";
    case "pickpocket":
      return "take one of your action cards";
    case "roadblock":
      return "close your road, so that you cannot shop today";
    case "taxes":
      return "collect Rp200k in taxes from you";
    case "spiceAudit":
      return "check your magic spices: 2 bags of garbage for each";
    case "evict":
      return "send you away from the market";
    case "swap":
      return "change places with you";
    case "giveGarbage":
      return "leave 1 bag of garbage with you";
  }
}

export const restaurantErrors: Record<RuleErrorCode, string> = {
  gameFinished: "The game is over.",
  wrongPhase: "You cannot do that now.",
  alreadyDone: "You have already decided that.",
  chooseFirst: "Answer the waiting choice first.",
  invalidChoice: "That choice is not possible.",
  invalidPlace: "You cannot go there.",
  notThere: "You are not at that place.",
  marketBlocked: "You cannot buy here now.",
  soldOut: "That is sold out.",
  reserved: "That is held for another chef.",
  notEnoughMoney: "You do not have enough money.",
  ownsUpgrade: "That upgrade is already owned.",
  noCards: "There are no action cards left.",
  notYourCard: "You do not have that card.",
  oneCardPerDay: "Only one action card a day.",
  invalidTarget: "You cannot choose that target.",
  noPower: "You cannot use your power now.",
  nothingToGain: "That would not do anything now.",
  notBidding: "You are not in this auction.",
  bidTooLow: "Your bid has to be higher.",
  invalidOffer: "That offer cannot be met.",
  tooManyOffers: "Take one of your offers back first.",
  offerGone: "That offer is gone.",
  restaurantClosed: "Your restaurant is closed today.",
  alreadyCooked: "You have already cooked today.",
  wrongIngredients: "Those ingredients do not fit.",
};

export const restaurantEn: RestaurantDictionary = {
  money,
  capital: (text) => text.charAt(0).toUpperCase() + text.slice(1),
  ingredients,
  effects: {
    magicSpice: "Replaces any ingredient.",
    nutmeg: "+1 point for a special dish.",
    tempeh: "Replaces meat or fish, and leaves 1 bag of garbage less.",
    sambal: "+1 point for an everyday dish.",
    luwakCoffee: "Sells for Rp500k at the supplier.",
  },
  places: {
    carbs: "Rice Store",
    garden: "Garden",
    vegetables: "Greens & Spices",
    meat: "Meat & Fish",
    prepared: "Corner Shop",
    mystery: "Night Market",
    supplier: "Supplier",
  },
  cuisines: {
    sumatera: "Sumatra",
    betawi: "Betawi",
    sunda: "Sunda",
    jawa: "Java",
    bali: "Bali & Nusa Tenggara",
    kalimantan: "Kalimantan",
    sulawesi: "Sulawesi",
    papua: "Maluku & Papua",
  },
  kinds: { basic: "Everyday dish", gourmet: "Special dish" },
  powers: {
    evict: "Before shopping, send one chef away from the market you share. Not at the Night Market.",
    surcharge: "Everything where you are costs other chefs Rp100k more. Not at the Night Market.",
    meatForVegetables:
      "Meat or fish can replace vegetables and spices. A dish with two meats or more earns Rp200k.",
    swap: "Before shopping, pay Rp100k to change places with another chef.",
    vegetablesForMeat:
      "Two vegetables or spices can replace one meat. After that, a chef of your choice throws away a meat.",
    requisition: "Once a day, buy an ingredient that another chef does not need for Rp100k.",
    shelfAnywhere: "Once a day, buy from the stockroom of any market, except the Night Market.",
    blockCounters:
      "Only you can buy what is on display where you are. Others only get the stockroom. Not at the Night Market.",
    butcher:
      "The first meat you buy each day comes with a free one from the stockroom. Every meat and fish can replace another.",
    giveGarbage: "Before choosing where to go, give one bag of garbage to another chef.",
    blackMarket: "Once a day, buy an action card from anywhere.",
    toll: "Before shopping, other chefs at your market pay for parking: Rp200k, or Rp100k with 5 or 6 players.",
  },
  powerActions: {
    evict: "Send away",
    swap: "Change places",
    requisition: "Seize an ingredient",
    shelfAnywhere: "Buy from another stockroom",
    giveGarbage: "Give garbage",
    blackMarket: "Buy an action card",
  },
  upgrades: {
    basicBook: ["Everyday cookbook", "Choose your next everyday dish from four recipes."],
    gourmetBook: ["Special cookbook", "Choose your next special dish from four recipes."],
    cooktop: ["Double stove", "Cook both of your dishes on the same day."],
    ads: ["Advertising", "Your daily income goes up by Rp100k."],
    celebrity: ["Celebrity guest", "Your daily income goes up by Rp100k."],
  },
  perks: {
    lessGarbage: "Every dish leaves 1 bag of garbage less.",
    dumpAnywhere: "Dump garbage from anywhere, for Rp200k a bag.",
    basicPoint: "+1 point for every everyday dish.",
    gourmetPoint: "+1 point for every special dish.",
    dishMoney: "Rp100k for every dish.",
    keepIngredient: "One ingredient comes back to you after cooking.",
    cheapPrepared: "The stockroom of the Corner Shop is Rp100k cheaper.",
    cheapMeat: "The stockroom of Meat & Fish is Rp100k cheaper.",
    cheapMystery: "The stockroom of the Night Market is Rp100k cheaper.",
  },
  cards: {
    block: ["Block", "Stops a card or power that is aimed at you. You are asked when it happens."],
    steal: ["Kitchen Thief", "Take an ingredient of your choice from another chef."],
    robbery: ["Robbery", "Take half of another chef's money."],
    review: ["Viral Review", "Played while cooking: +1 point for that dish."],
    vegan: ["Vegan Day", "Played while cooking: vegetables, spices and garden produce can replace meat and anything from the Corner Shop."],
    spiceAudit: ["Spice Check", "Every chef, you included, gets 2 bags of garbage for each magic spice."],
    contamination: ["Broken Fridge", "Chefs of your choice get 1 bag of garbage and throw away 1 ingredient."],
    discount: ["Discount", "Everything you buy today costs half."],
    inspector: ["Health Inspector", "Two chefs pay you Rp100k for each of their bags of garbage. Only before choosing where to go."],
    fridgeRaid: ["Stockroom Raid", "Take two ingredients of your choice from the stockroom of one market."],
    closure: ["Closed for Now", "Two restaurants cannot cook today, unless they pay you Rp500k. Only before choosing where to go."],
    jackpot: ["Lottery", "Get Rp800k if you have two of the same ingredient."],
    monopoly: ["Monopoly", "Every chef hands over one kind of ingredient that you choose."],
    critic: ["Food Critic", "One chef loses 1 point."],
    pickpocket: ["Pickpocket", "Take a random action card from another chef."],
    rats: ["Market Rats", "Only you can buy at one market, until the others have paid Rp500k in total."],
    roadblock: ["Road Closed", "Chefs of your choice cannot shop today. Only before choosing where to go."],
    spree: ["Shopping Spree", "You can buy at every market today."],
    specialOrder: ["Special Order", "Take one ingredient from any display for free."],
    taxes: ["Taxes", "Every chef pays you Rp200k."],
    recycling: ["Recycling", "Dump up to 3 bags of garbage and get Rp100k for each."],
  },
  phases: {
    chefs: "Choose your chef",
    plan: "Choose where to go",
    powers: "Chef powers",
    auction: "Auction",
    shop: "Shopping",
    cook: "Cooking",
    finished: "Finished",
  },
  strike,
  tagline: "Run a restaurant from your region, fight over ingredients at the market, and cook your way to 20 points before your friends do.",
  points: (n) => (n === 1 ? "1 point" : `${n} points`),
  garbage: (n) => `${n} garbage`,
  list: (names) => new Intl.ListFormat("en").format(names),
  everyone: "Everyone",
  own: "A dish of your region: +1 point",

  bonus: {
    title: "Bonuses along the way",
    at: (points) => `${points} points`,
    left: (points) => (points === 1 ? "1 point to go" : `${points} points to go`),
    received: "Received",
    active: "Active",
    money: (amount) => `Get ${amount}.`,
    relief: (amount) => `Dump 2 bags of garbage, or get ${amount}.`,
    upgrade: (name, amount) => `${name} for free. Already have it? Get ${amount}.`,
    cards: (draw, keep) =>
      draw === keep
        ? `Get ${keep} action card${keep === 1 ? "" : "s"}.`
        : `See ${draw} action cards, keep ${keep}.`,
    shelves: (n) =>
      n === 1
        ? "Take 1 ingredient from a stockroom of your choice."
        : `Take 1 ingredient from ${n} different stockrooms.`,
  },

  screen: {
    day: (n) => `Day ${n}`,
    pantry: "Your ingredients",
    pantryEmpty: "No ingredients yet.",
    recipes: "Your menu",
    cards: "Action cards",
    noCards: "No action cards yet.",
    myPlace: "Your restaurant",
    shelf: "Stock",
    shelfCount: (n) => `${n} left`,
    shelfEmpty: "empty",
    money: "money",
    points: "points",
    garbage: "garbage",
    ingredients: "ingredients",
    actionCards: "action cards",
    income: (amount) => `${amount} a day`,
    look: (name) => `Look at ${name}'s restaurant`,
    have: (name) => `${name}, ready`,
    lack: (name) => `${name}, missing`,
    choices: "Choose now",
    hide: "Look at the table first",
    nextGarbage: (n) => `+${n} tomorrow`,
  },

  status: {
    chefsHint: "One of these two chefs will run your kitchen.",
    planHint: "Tap an ingredient or a place.",
    planned: (place) => `You are going to: ${place}.`,
    roadblocked: "Your road is closed. You cannot shop today.",
    waiting: (names) => `Waiting for ${names}.`,
    waitingAll: "Waiting for the others.",
    awayTitle: "You were sent away",
    away: (place) => `Choose another place than ${place}.`,
    auctionTitle: "You are in an auction",
    auctionHint: "Bid more, or step out.",
    auctionLead: "Your bid is the highest. Wait for the others.",
    shopHint: "Buy, barter, then press Done.",
    shopNowhere: "You cannot buy anything today, but you can barter.",
    cookTitle: "Time to cook",
    cookHint: "Cook your dish, or keep the ingredients.",
    offer: (name) => `${name} is waiting for your answer.`,
  },

  plan: {
    go: (place) => `Go to ${place}`,
    goFor: (place, item) => `${place}, for ${item}`,
    pick: "Choose a place first",
    goHere: (place) => `Choose ${place} without an ingredient`,
    want: (item, place) => `Go for ${item} at ${place}`,
    wantHint: "What you go for is held for you. If someone else wants it too, there is an auction.",
  },

  powersPanel: {
    title: (chef) => `${chef}'s power`,
    evict: "Who do you send away?",
    swap: "Who do you change places with? It costs Rp100k.",
    giveGarbage: "Who gets your garbage?",
    requisition: "Whose ingredient do you buy?",
    shelfAnywhere: "Which stockroom do you buy from?",
    blackMarket: (amount) => `Buy a random action card for ${amount}?`,
    skip: "Do not use it",
    used: "You have used your power today.",
    use: "Use power",
  },

  auction: {
    title: (item, place) => `Auction: ${item} at ${place}`,
    noBid: (amount) => `No bids yet. It starts at ${amount}.`,
    high: (name, amount) => `${name} bids ${amount}`,
    plusGarbage: (n) => ` and takes ${n} garbage`,
    bid: (amount) => `Bid ${amount}`,
    bidGarbage: (amount, n) => `Bid ${amount} and take ${n} garbage`,
    tie: "You have as much money as the highest bid. You can win by taking garbage as well.",
    fold: "Step out",
    lead: "Your bid is the highest.",
    watching: "You are only watching.",
    money: (amount) => `You have ${amount}`,
    less: "Lower the bid",
    more: "Raise the bid",
  },

  shop: {
    buy: (item, amount) => `Buy ${item}, ${amount}`,
    buyShelf: (place, amount) => `Buy a random ingredient from the stockroom of ${place}, ${amount}`,
    sold: "Sold",
    heldFor: (name) => `Held for ${name}`,
    heldForYou: "Held for you",
    blocked: (name) => `${name} claims the display`,
    rats: (name) => `Rats! Only ${name} can buy here.`,
    ratsYou: "Your rats guard this market.",
    payRats: (amount, paid) => `Chase the rats away: pay ${amount} (${paid} of Rp500k so far)`,
    owned: "Owned",
    short: (amount) => `${amount} short`,
    brief: {
      basicBook: "Pick 1 of 4 recipes.",
      gourmetBook: "Pick 1 of 4 recipes.",
      cooktop: "Cook 2 dishes a day.",
      ads: "+Rp100k a day.",
      celebrity: "+Rp100k a day.",
    },
    supplierHint: "Upgrades, action cards, and a garbage bin.",
    card: "Action card",
    cardText: "One random card.",
    dump: "Dump 1 garbage",
    dumpText: (n) => `You have ${n}.`,
    coffee: "Sell luwak coffee",
    coffeeText: (n) => (n === 0 ? "You have none." : `You have ${n}.`),
    reopen: "Reopen your restaurant",
    closed: (name) => `${name} closed your restaurant. You cannot cook today.`,
    done: "Done shopping",
    doneAlready: "Waiting for the others",
  },

  barter: {
    title: "Barter",
    hint: "Trade ingredients, money, recipes or garbage with anyone, wherever you are.",
    botsOnly: "Bots cannot barter yet. Play with friends to trade with each other.",
    make: "Make an offer",
    suggestions: "Your friends have what you are looking for:",
    suggestion: (item, name) => `Ask ${name} for ${item}`,
    dialogTitle: "Barter offer",
    with: "Offer to",
    nothing: "nothing",
    money: "Money",
    garbage: "Garbage",
    ingredients: "Ingredients",
    recipes: "Recipes",
    upgrades: "Upgrades",
    cards: "Action cards",
    recipeHint: "A recipe can only be traded for one of the same kind.",
    send: "Send the offer",
    empty: "Fill in one of the sides first.",
    limit: "You already have three offers. Take one back first.",
    from: (name) => `Offer from ${name}`,
    yours: (name) => `Your offer to ${name}`,
    private: "Only for you",
    youGive: "You give",
    youGet: "You get",
    accept: "Accept",
    decline: "Decline",
    withdraw: "Take back",
    cannot: "You do not have all of it",
    less: (what) => `Less ${what.toLowerCase()}`,
    more: (what) => `More ${what.toLowerCase()}`,
  },

  cook: {
    title: (name) => `Cook ${name}`,
    cook: "Cook",
    cookFor: (points) => `Cook, +${points} ${points === 1 ? "point" : "points"}`,
    ready: "All ingredients are ready.",
    missing: (names) => `Missing: ${names}.`,
    done: "Cooked today",
    limit: "Only one dish a day. The double stove makes it two.",
    use: "Tap an ingredient to use something else instead.",
    instead: (item) => `Instead of ${item}`,
    noInstead: "Nothing in your kitchen can replace it.",
    boost: (item) => `Add ${item}`,
    plusOne: "+1 point",
    card: "Play a card",
    keep: "The ingredient that comes back to you",
    spoil: "Who throws away a meat?",
    value: "What the dish is worth",
    recipe: "Recipe",
    garbage: (n) => `Your garbage (${n})`,
    own: "Dish of your region",
    perk: "Restaurant bonus",
    review: "Viral Review",
    leaves: (n) => (n === 0 ? "Leaves no garbage." : `Leaves ${n} garbage.`),
    skip: "Do not cook today",
    finish: "Done cooking",
  },

  card: {
    play: "Play",
    onePerDay: "You have already played a card today.",
    early: "Only before choosing where to go.",
    later: "Can be played while choosing where to go or shopping.",
    withDish: "Played from the cooking screen.",
    auto: "Comes up by itself when you are attacked.",
    target: "Choose a target",
    targets: (max) => (max === 2 ? "Choose one or two targets" : "Choose one target or more"),
    ingredient: "Choose an ingredient",
    market: "Choose a market",
    slot: "Choose from the displays",
  },

  choice: {
    block: (name) => `${name} attacks you`,
    blockBody: (name, what) => `${name} wants to ${what}. Use a Block card?`,
    save: (name) => `${name} blocked it`,
    saveBody: (name) => `${name} stopped your attack. Use a Block card to make it work anyway?`,
    useBlock: "Use Block",
    letGo: "Let it happen",
    discard: "Throw away an ingredient",
    discardBody: "Your fridge broke. Choose what to throw away.",
    raid: (place) => `Stockroom of ${place}`,
    raidBody: (n) => `Choose ${n} ingredient${n === 1 ? "" : "s"}.`,
    recipe: (kind) => `Your next ${kind.toLowerCase()}`,
    recipeBody: "Your cookbook offers some recipes. Choose one.",
    relief: "Restaurant bonus",
    reliefGarbage: (n) => `Dump ${n} garbage`,
    reliefMoney: (amount) => `Take ${amount}`,
    cards: "Bonus: action cards",
    cardsBody: (n) => `Keep ${n}.`,
    shelves: "Bonus: from the stockroom",
    shelvesBody: (n) => (n === 1 ? "Choose a stockroom." : `Choose ${n} different stockrooms.`),
    confirm: "Take",
  },

  intro: {
    title: "Welcome, boss!",
    body: (restaurant) => `Choose the chef who will run ${restaurant}. The first to reach 20 points wins.`,
    pick: "Choose a chef",
    choose: (chef) => `Choose ${chef}`,
    everyone: "Everybody's chef",
    none: "No chef chosen yet.",
  },

  player: {
    barter: "Barter",
    pantry: "Ingredients",
    recipes: "Menu",
    upgrades: "Upgrades",
    none: "None yet",
    cooked: "Dishes so far",
    nothingCooked: "Has not cooked anything yet.",
  },

  results: {
    title: (name) => `${name} wins!`,
    titleYou: "You win!",
    titleTie: "It's a tie!",
    gourmet: "Special dishes",
    basic: "Everyday dishes",
    money: "Money left",
    total: "Points",
    showTable: "See the table",
  },

  log: {
    chef: (name, chef) => `${name} chose ${chef}`,
    day: (n) => `Day ${n} begins`,
    power: (name, chef) => `${name} uses the power of ${chef}`,
    card: (name, card) => `${name} plays ${card}`,
    steal: (name, target, item) => `${name} takes ${item} from ${target}`,
    monopoly: (name, target, n, item) => `${name} takes ${n} ${item} from ${target}`,
    requisition: (name, target, item) => `${name} buys ${item} from ${target}`,
    spoil: (target, item) => `${target} has to throw away ${item}`,
    takeMoney: (name, target, amount) => `${name} gets ${amount} from ${target}`,
    inspector: (name, target, amount) => `${target} pays ${name} a garbage fine of ${amount}`,
    toll: (name, target, amount) => `${target} pays ${name} ${amount} for parking`,
    taxes: (name, target, amount) => `${target} pays ${name} ${amount} in taxes`,
    contamination: (target) => `The fridge of ${target} breaks: +1 garbage`,
    spiceAudit: (target, n) => `${target} gets ${n} garbage for magic spice`,
    critic: (target) => `${target} loses 1 point`,
    pickpocket: (name, target) => `${name} takes an action card from ${target}`,
    closure: (target) => `The restaurant of ${target} is closed today`,
    roadblock: (target) => `${target} cannot shop today`,
    evict: (name, target) => `${name} sends ${target} away`,
    swap: (name, target) => `${name} changes places with ${target}`,
    giveGarbage: (name, target) => `${name} leaves garbage with ${target}`,
    blocked: (name) => `${name} blocks it`,
    auction: (name, item, amount) => `${name} wins the auction for ${item}, ${amount}`,
    buy: (name, item, amount) => `${name} buys ${item}, ${amount}`,
    free: (name, item) => `${name} gets ${item} for free`,
    buyCard: (name) => `${name} buys an action card`,
    upgrade: (name, what) => `${name} buys ${what}`,
    sellCoffee: (name) => `${name} sells luwak coffee`,
    dump: (name, n) => `${name} dumps ${n} garbage`,
    payRats: (name, place, amount) => `${name} pays ${amount} to get the rats out of ${place}`,
    reopen: (name) => `${name} reopens the restaurant`,
    trade: (name, partner) => `${name} and ${partner} barter`,
    cook: (name, dish, points) => `${name} cooks ${dish} (+${points})`,
    level: (name, points) => `${name}'s restaurant gets its ${points} point bonus`,
  },

  rules: {
    intro:
      "Run restaurants from all over Indonesia. Buy ingredients, barter, and cook your dishes. The first to reach 20 points wins.",
    dayTitle: "What happens every day",
    daySteps: [
      ["1. Choose where to go", "Everyone gets Rp300k, then secretly chooses a market or the supplier. You can point at one ingredient that you want."],
      ["2. Auction", "If two chefs want the same ingredient, the highest bid gets it."],
      ["3. Shopping and bartering", "Everyone shops at the same time: first come, first served. You can only buy where you are, but you can barter with anyone."],
      ["4. Cooking", "With all the ingredients, you cook one dish and get its points. A new recipe takes its place right away."],
    ],
    shopTitle: "Display and stockroom",
    shop: "On display you see what you buy. From the stockroom you get a random ingredient for the same price. Every night, the item on the right of the display is replaced.",
    garbageTitle: "Garbage",
    garbage:
      "The more points a dish brings, the more garbage it leaves, up to 6 bags. Each bag takes 1 point off every dish you cook after that, until you dump it at the supplier for Rp100k.",
    pointsTitle: "Extra points",
    points:
      "Dishes from the region of your restaurant are worth 1 point more. At 3, 7 and 12 points, your restaurant gets a bonus.",
    mysteryTitle: "Ingredients at the Night Market",
    supplierTitle: "At the supplier",
    cardsTitle: "Action cards",
    cards:
      "Everyone starts with one card, and can buy more at the supplier. You can play one card a day. Block cards do not count: you are asked when someone attacks you.",
    barterTitle: "Barter",
    barter:
      "Ingredients, money, garbage, recipes, upgrades and action cards can be traded. Make an offer to one chef or to everyone. Bots cannot barter yet.",
    chefsTitle: "All the chefs",
    chefs: "At the start of the game, every player chooses one of two chefs. Nobody sees the others' choice until everyone has chosen.",
    endTitle: "End of the game",
    end: "The day on which someone reaches 20 points is finished first. Most points wins. If that is a tie, the most special dishes decide, then the most money.",
  },
};
