/**
 * FreshAI Real Dataset Downloader v3
 * Uses LoremFlickr (free, no API key, real Flickr photos) 
 * + Foodish API (cooked food) + TheMealDB (meals)
 * 
 * Target: ~18 photos per food × 57 foods = ~1000 real images
 * Structure: dataset/{food_name}/fresh/*.jpg  and  dataset/{food_name}/bad/*.jpg
 */

const https = require('https');
const http  = require('http');
const fs    = require('fs');
const path  = require('path');

const DATASET_ROOT  = path.join(__dirname, 'dataset');
const UA            = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) FreshAI/3.0';
const FRESH_TARGET  = 9;
const BAD_TARGET    = 9;
const DELAY_MS      = 1200;  // polite delay between requests

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const mkdirSafe = (d) => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); };

// ──────────────────────────────────────────────────────────────
// DOWNLOAD WITH REDIRECT FOLLOWING
// ──────────────────────────────────────────────────────────────
function dlFollow(urlStr, destPath) {
  return new Promise((resolve) => {
    const try_ = (url, hops) => {
      if (hops > 8) return resolve(false);
      // Resolve relative paths
      if (url.startsWith('//')) url = 'https:' + url;
      if (url.startsWith('/'))  url = 'https://loremflickr.com' + url;

      const mod = url.startsWith('https') ? https : http;
      const req = mod.get(url, { headers: { 'User-Agent': UA }, timeout: 25000 }, res => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          let loc = res.headers.location;
          if (loc.startsWith('/'))  loc = new URL(url).origin + loc;
          if (loc.startsWith('//')) loc = 'https:' + loc;
          return try_(loc, hops + 1);
        }
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          if (res.statusCode === 200 && buf.length > 5000) {
            fs.writeFileSync(destPath, buf);
            resolve(true);
          } else {
            resolve(false);
          }
        });
      });
      req.on('error', () => resolve(false));
      req.on('timeout', () => { req.destroy(); resolve(false); });
    };
    try_(urlStr, 0);
  });
}

// ──────────────────────────────────────────────────────────────
// SOURCE 1: LOREMFLICKR — Real Flickr photos by keyword
// URL format: https://loremflickr.com/600/450/{keyword1},{keyword2}/all
// Each call returns a DIFFERENT random photo (random=N for variety)
// ──────────────────────────────────────────────────────────────
async function downloadLoremFlickr(keywords, destDir, foodName, type, startIdx, target) {
  let count = startIdx;
  const kwStr = keywords.replace(/\s+/g, ',');
  let attempts = 0;
  
  while (count < target && attempts < target * 4) {
    attempts++;
    const rand = Math.floor(Math.random() * 9999);
    const url  = `https://loremflickr.com/600/450/${encodeURIComponent(kwStr)}/all?random=${rand}`;
    const dest = path.join(destDir, `${foodName}_${type}_${String(count + 1).padStart(2, '0')}.jpg`);
    const ok   = await dlFollow(url, dest);
    if (ok) { count++; process.stdout.write(`${count} `); }
    await sleep(DELAY_MS);
  }
  return count;
}

// ──────────────────────────────────────────────────────────────
// SOURCE 2: FOODISH API — Random photos by food category
// ──────────────────────────────────────────────────────────────
function foodishGet(category) {
  return new Promise((resolve) => {
    https.get(
      { hostname: 'foodish-api.com', path: `/api/images/${category}`, headers: { 'User-Agent': UA }, timeout: 10000 },
      res => {
        let d = ''; res.setEncoding('utf8');
        res.on('data', c => d += c);
        res.on('end', () => { try { resolve(JSON.parse(d)?.image || null); } catch { resolve(null); } });
      }
    ).on('error', () => resolve(null)).on('timeout', function() { this.destroy(); resolve(null); });
  });
}

async function downloadFoodish(category, destDir, foodName, startIdx, target) {
  let count = startIdx;
  const seen = new Set();
  let tries = 0;
  
  while (count < target && tries < target * 5) {
    tries++;
    const imgUrl = await foodishGet(category);
    if (!imgUrl || seen.has(imgUrl)) { await sleep(500); continue; }
    seen.add(imgUrl);
    const dest = path.join(destDir, `${foodName}_fresh_${String(count + 1).padStart(2, '0')}.jpg`);
    const ok   = await dlFollow(imgUrl, dest);
    if (ok) { count++; process.stdout.write(`${count} `); }
    await sleep(800);
  }
  return count;
}

// ──────────────────────────────────────────────────────────────
// SOURCE 3: THEMEALDB — Meal photos
// ──────────────────────────────────────────────────────────────
async function getMealDBUrls(mealdbCategory, count) {
  return new Promise(resolve => {
    https.get(
      { hostname: 'www.themealdb.com', path: `/api/json/v1/1/filter.php?c=${mealdbCategory}`, headers: { 'User-Agent': UA }, timeout: 10000 },
      res => {
        let d = ''; res.setEncoding('utf8');
        res.on('data', c => d += c);
        res.on('end', () => {
          try {
            const j = JSON.parse(d);
            const urls = (j.meals || []).slice(0, count + 5).map(m => m.strMealThumb + '/preview');
            resolve(urls);
          } catch { resolve([]); }
        });
      }
    ).on('error', () => resolve([]));
  });
}

async function downloadMealDB(mealdbCat, destDir, foodName, startIdx, target) {
  let count = startIdx;
  const urls = await getMealDBUrls(mealdbCat, target - startIdx);
  for (const url of urls) {
    if (count >= target) break;
    const dest = path.join(destDir, `${foodName}_fresh_${String(count + 1).padStart(2, '0')}.jpg`);
    const ok = await dlFollow(url, dest);
    if (ok) { count++; process.stdout.write(`${count} `); }
    await sleep(800);
  }
  return count;
}

// ──────────────────────────────────────────────────────────────
// FOOD ITEMS CONFIGURATION
// freshKw = LoremFlickr keywords for fresh photos
// badKw   = LoremFlickr keywords for bad/rotten photos
// src     = primary source for fresh (wiki|foodish|mealdb|loremflickr)
// ──────────────────────────────────────────────────────────────
const FOODS = [
  // FRUITS
  { name:'apple',      cat:'fruits',      freshKw:'fresh,apple,fruit',           badKw:'rotten,apple,damaged,decay' },
  { name:'banana',     cat:'fruits',      freshKw:'fresh,banana,yellow,fruit',   badKw:'overripe,banana,brown,rotten' },
  { name:'orange',     cat:'fruits',      freshKw:'fresh,orange,citrus,fruit',   badKw:'rotten,orange,moldy,spoiled' },
  { name:'mango',      cat:'fruits',      freshKw:'fresh,mango,tropical,fruit',  badKw:'rotten,mango,spoiled' },
  { name:'grapes',     cat:'fruits',      freshKw:'fresh,grapes,bunch,fruit',    badKw:'rotten,grapes,moldy,decay' },
  { name:'strawberry', cat:'fruits',      freshKw:'fresh,strawberry,red,fruit',  badKw:'moldy,strawberry,rotten' },
  { name:'pineapple',  cat:'fruits',      freshKw:'fresh,pineapple,tropical',    badKw:'rotten,pineapple,spoiled' },

  // VEGETABLES
  { name:'tomato',   cat:'vegetables', freshKw:'fresh,tomato,red,vegetable',   badKw:'rotten,tomato,spoiled,mold' },
  { name:'carrot',   cat:'vegetables', freshKw:'fresh,carrot,orange,vegetable',badKw:'rotten,carrot,wilted,spoiled' },
  { name:'potato',   cat:'vegetables', freshKw:'fresh,potato,vegetable',       badKw:'rotten,potato,sprouting,decay' },
  { name:'spinach',  cat:'vegetables', freshKw:'fresh,spinach,green,leaves',   badKw:'wilted,spinach,yellow,rotten' },
  { name:'onion',    cat:'vegetables', freshKw:'fresh,onion,bulb,vegetable',   badKw:'rotten,onion,spoiled,mold' },
  { name:'broccoli', cat:'vegetables', freshKw:'fresh,broccoli,green',         badKw:'yellow,broccoli,wilted,rotten' },
  { name:'cucumber', cat:'vegetables', freshKw:'fresh,cucumber,green',         badKw:'rotten,cucumber,spoiled' },

  // DAIRY
  { name:'milk',   cat:'dairy', freshKw:'fresh,milk,dairy,white,glass',  badKw:'spoiled,sour,milk,curdled' },
  { name:'cheese', cat:'dairy', freshKw:'fresh,cheese,dairy,block',      badKw:'moldy,cheese,rotten,spoiled' },
  { name:'butter', cat:'dairy', freshKw:'fresh,butter,dairy,block',      badKw:'rancid,butter,expired,spoiled' },
  { name:'yogurt', cat:'dairy', freshKw:'fresh,yogurt,dairy,cup',        badKw:'expired,yogurt,spoiled,sour' },

  // MEAT
  { name:'chicken', cat:'meat', freshKw:'fresh,raw,chicken,poultry',     badKw:'rotten,chicken,spoiled,raw' },
  { name:'steak',   cat:'meat', freshKw:'fresh,beef,steak,raw,meat',     badKw:'spoiled,rotten,beef,meat' },
  { name:'bacon',   cat:'meat', freshKw:'fresh,bacon,raw,pork,strips',   badKw:'rotten,bacon,spoiled,pork' },

  // SEAFOOD
  { name:'fish',   cat:'seafood', freshKw:'fresh,fish,raw,seafood',       badKw:'rotten,fish,spoiled,decomposed' },
  { name:'shrimp', cat:'seafood', freshKw:'fresh,shrimp,prawns,seafood',  badKw:'spoiled,shrimp,rotten' },
  { name:'crab',   cat:'seafood', freshKw:'fresh,crab,seafood,raw',       badKw:'rotten,crab,spoiled,seafood' },

  // COOKED FOOD — Foodish/MealDB for fresh, LoremFlickr for bad
  { name:'biryani',  cat:'cooked_food', src:'foodish', foodishCat:'biryani',  freshKw:'biryani,rice,Indian,food', badKw:'spoiled,rotten,rice,food,mold' },
  { name:'rice',     cat:'cooked_food', src:'foodish', foodishCat:'rice',     freshKw:'cooked,rice,bowl,food', badKw:'spoiled,rice,rotten,mold' },
  { name:'pasta',    cat:'cooked_food', src:'foodish', foodishCat:'pasta',    freshKw:'pasta,Italian,food,bowl', badKw:'spoiled,pasta,rotten,mold' },
  { name:'pizza',    cat:'junk_food',   src:'foodish', foodishCat:'pizza',    freshKw:'pizza,fresh,hot,food', badKw:'old,pizza,moldy,rotten' },
  { name:'burger',   cat:'junk_food',   src:'foodish', foodishCat:'burger',   freshKw:'burger,fresh,sandwich,food', badKw:'old,burger,spoiled,rotten' },
  { name:'samosa',   cat:'junk_food',   src:'foodish', foodishCat:'samosa',   freshKw:'samosa,fried,Indian,snack', badKw:'stale,old,fried,food,rotten' },
  { name:'curry',    cat:'cooked_food', src:'mealdb',  mealdbCat:'Chicken',   freshKw:'curry,chicken,Indian,food', badKw:'spoiled,curry,rotten,food' },
  { name:'soup',     cat:'cooked_food', src:'mealdb',  mealdbCat:'Miscellaneous', freshKw:'fresh,soup,hot,bowl', badKw:'spoiled,soup,rotten,food' },

  // BAKERY
  { name:'bread',     cat:'bakery', freshKw:'fresh,bread,loaf,bakery',    badKw:'moldy,bread,rotten,stale' },
  { name:'cake',      cat:'bakery', freshKw:'fresh,cake,bakery,sweet',    badKw:'moldy,cake,spoiled,rotten' },
  { name:'croissant', cat:'bakery', freshKw:'fresh,croissant,pastry',     badKw:'stale,moldy,croissant,old' },
  { name:'bagel',     cat:'bakery', freshKw:'fresh,bagel,bread,baked',    badKw:'moldy,bagel,stale,rotten' },

  // SNACKS
  { name:'chips',   cat:'snacks', freshKw:'potato,chips,snack,bowl',   badKw:'stale,chips,crushed,expired' },
  { name:'popcorn', cat:'snacks', freshKw:'fresh,popcorn,snack,bowl',  badKw:'stale,old,popcorn,expired' },
  { name:'pretzel', cat:'snacks', freshKw:'fresh,pretzel,snack,baked', badKw:'stale,pretzel,old,expired' },

  // SWEETS
  { name:'chocolate', cat:'sweets', freshKw:'chocolate,bar,candy,sweet',  badKw:'expired,chocolate,bloom,melted' },
  { name:'candy',     cat:'sweets', freshKw:'candy,sweet,colorful,sugar', badKw:'expired,candy,melted,old' },
  { name:'donut',     cat:'sweets', freshKw:'fresh,donut,glazed,sweet',   badKw:'stale,donut,old,moldy' },
  { name:'ice_cream', cat:'sweets', freshKw:'fresh,ice,cream,dessert,scoop', badKw:'melted,ice,cream,old' },

  // GRAINS
  { name:'wheat', cat:'grains', freshKw:'wheat,grain,flour,fresh', badKw:'moldy,wheat,damaged,grain' },
  { name:'corn',  cat:'grains', freshKw:'fresh,corn,maize,cob',   badKw:'rotten,corn,damaged,mold' },
  { name:'oats',  cat:'grains', freshKw:'fresh,oats,cereal,grain',badKw:'expired,oats,rotten,grain' },

  // BEVERAGES
  { name:'coffee',     cat:'beverages', freshKw:'fresh,hot,coffee,cup,espresso', badKw:'stale,cold,coffee,spoiled' },
  { name:'tea',        cat:'beverages', freshKw:'fresh,hot,tea,cup,drink',       badKw:'cold,stale,tea,old' },
  { name:'smoothie',   cat:'beverages', freshKw:'fresh,fruit,smoothie,glass',    badKw:'expired,smoothie,fermented' },
  { name:'fruit_juice',cat:'beverages', freshKw:'fresh,fruit,juice,glass',       badKw:'expired,juice,fermented,old' },

  // NUTS
  { name:'almonds', cat:'nuts_seeds', freshKw:'fresh,almonds,nuts,bowl',  badKw:'rancid,almonds,old,spoiled' },
  { name:'walnuts', cat:'nuts_seeds', freshKw:'fresh,walnuts,nuts,food',  badKw:'rancid,walnuts,moldy,old' },
  { name:'cashews', cat:'nuts_seeds', freshKw:'fresh,cashews,nuts,bowl',  badKw:'rancid,cashews,expired,nuts' },

  // OTHERS
  { name:'honey', cat:'others', freshKw:'fresh,honey,jar,golden',      badKw:'crystallized,honey,old,expired' },
  { name:'sauce', cat:'others', freshKw:'fresh,tomato,sauce,jar,food', badKw:'expired,sauce,spoiled,moldy,jar' },
  { name:'fries', cat:'junk_food', freshKw:'fresh,french,fries,hot',   badKw:'cold,stale,fries,soggy,old' },
];

// ──────────────────────────────────────────────────────────────
// PROCESS EACH FOOD ITEM
// ──────────────────────────────────────────────────────────────
async function processFood(food, idx, total) {
  const freshDir = path.join(DATASET_ROOT, food.name, 'fresh');
  const badDir   = path.join(DATASET_ROOT, food.name, 'bad');
  mkdirSafe(freshDir);
  mkdirSafe(badDir);

  const existFresh = fs.readdirSync(freshDir).filter(f => /\.(jpg|png|webp)$/i.test(f)).length;
  const existBad   = fs.readdirSync(badDir).filter(f => /\.(jpg|png|webp)$/i.test(f)).length;

  console.log(`\n[${idx}/${total}] 📂 ${food.name} | fresh:${existFresh}/${FRESH_TARGET} bad:${existBad}/${BAD_TARGET}`);

  let freshCount = existFresh;
  let badCount   = existBad;

  // ── FRESH images ──
  if (freshCount < FRESH_TARGET) {
    process.stdout.write(`  📸 fresh: `);
    if (food.src === 'foodish' && food.foodishCat) {
      freshCount = await downloadFoodish(food.foodishCat, freshDir, food.name, freshCount, FRESH_TARGET);
    } else if (food.src === 'mealdb' && food.mealdbCat) {
      freshCount = await downloadMealDB(food.mealdbCat, freshDir, food.name, freshCount, FRESH_TARGET);
      // top-up with LoremFlickr if not enough
      if (freshCount < FRESH_TARGET && food.freshKw) {
        freshCount = await downloadLoremFlickr(food.freshKw, freshDir, food.name, 'fresh', freshCount, FRESH_TARGET);
      }
    } else if (food.freshKw) {
      freshCount = await downloadLoremFlickr(food.freshKw, freshDir, food.name, 'fresh', freshCount, FRESH_TARGET);
    }
    console.log(`→ ${freshCount}`);
  } else {
    console.log(`  📸 fresh: ✓ ${existFresh} already`);
  }

  // ── BAD / DAMAGED images — always LoremFlickr ──
  if (badCount < BAD_TARGET) {
    process.stdout.write(`  🤢 bad:   `);
    if (food.badKw) {
      badCount = await downloadLoremFlickr(food.badKw, badDir, food.name, 'bad', badCount, BAD_TARGET);
    }
    console.log(`→ ${badCount}`);
  } else {
    console.log(`  🤢 bad:   ✓ ${existBad} already`);
  }

  return { freshCount, badCount };
}

// ──────────────────────────────────────────────────────────────
// MAIN
// ──────────────────────────────────────────────────────────────
async function main() {
  console.log('══════════════════════════════════════════════════════');
  console.log('  🍎 FreshAI Real Dataset Downloader v3');
  console.log('  📷 Source: LoremFlickr (real Flickr photos, free)');
  console.log(`  🗂️  Foods: ${FOODS.length} items | Target: ~${FOODS.length * (FRESH_TARGET + BAD_TARGET)} images`);
  console.log('══════════════════════════════════════════════════════\n');

  let totalFresh = 0, totalBad = 0;
  const t0 = Date.now();

  for (let i = 0; i < FOODS.length; i++) {
    try {
      const { freshCount, badCount } = await processFood(FOODS[i], i + 1, FOODS.length);
      totalFresh += freshCount;
      totalBad   += badCount;
      console.log(`  🔢 Total: ${totalFresh + totalBad} images downloaded`);
    } catch(e) {
      console.log(`  ⚠️  Error on ${FOODS[i].name}: ${e.message}`);
    }
    await sleep(500);
  }

  const elapsed = Math.round((Date.now() - t0) / 1000);
  console.log('\n══════════════════════════════════════════════════════');
  console.log(`✅ DONE in ${elapsed}s`);
  console.log(`📊 ${totalFresh} fresh + ${totalBad} bad = ${totalFresh + totalBad} real images`);
  console.log(`📂 Saved to: ${DATASET_ROOT}`);
  console.log('══════════════════════════════════════════════════════');
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
