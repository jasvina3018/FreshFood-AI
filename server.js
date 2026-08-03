const express = require("express");

const path = require("path");

const fs = require("fs");

const app = express();

/* PORT */

const PORT = 5000;

/* MIDDLEWARE */

app.use(express.json());

app.use(express.urlencoded({ extended:true }));

app.use(express.static(path.join(__dirname, "public")));
app.use("/Fresh AI", express.static(path.join(__dirname, "Fresh AI")));
app.use(express.static(path.join(__dirname, "Fresh AI")));

/* AI FOOD VISION API (Secure Server Route) */
app.post("/api/analyze", async (req, res) => {
  try {
    const { base64, mime } = req.body;
    if (!base64) {
      return res.status(400).json({ success: false, message: "No image base64 provided" });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY || "";
    if (!apiKey) {
      return res.json({ success: false, fallback: true, message: "No server API key set" });
    }

    const prompt = `You are a strict food freshness expert AI with computer vision capability.

STEP 1 — VALIDATION (check this first):
- If the image shows a HUMAN FACE, PERSON, SELFIE, BODY PART → isFood: false
- If it shows ELECTRONICS, FURNITURE, VEHICLE, SCENERY, TEXT DOCUMENT → isFood: false
- If the image is BLANK, COMPLETELY DARK, or BLURRY with no recognizable object → isFood: false
- Only continue if the image contains ACTUAL FOOD (raw, cooked, or packaged junk food/snacks)

STEP 2 — FOOD IDENTIFICATION:
- Identify exact food name (e.g. "Oreo Cookie", "Cauliflower", "Biryani", "Apple")
- Determine if it is Packaged/Junk Food vs Home-Cooked/Fresh Produce (isJunkFood: boolean)
- For Packaged/Junk Food: include specific advice (e.g. "Okay occasionally as a snack, but avoid daily eating")

STEP 3 — FRESHNESS ASSESSMENT:
- Fresh, Aging, Expiring, or Spoiled

Respond ONLY with a valid JSON object:
{
  "isFood": true,
  "food": "exact specific food name",
  "emoji": "single matching emoji",
  "category": "Fruit | Vegetable | Dairy | Grain | Cooked | Fast Food | Snack | Beverage | Meat | Seafood | Bakery",
  "isCooked": false,
  "isJunkFood": false,
  "status": "Fresh | Aging | Expiring | Spoiled",
  "shelfDays": 7,
  "calories": 150,
  "vitamins": "Vitamin C, B-Complex",
  "minerals": "Iron, Potassium",
  "protein": 2.5,
  "carbs": 20.0,
  "fat": 3.0,
  "fiber": 2.0,
  "healthBenefit": "One sentence about key health benefits when fresh",
  "healthRisk": "One sentence about health risk if spoiled or overconsumed",
  "storage": "Specific storage instruction",
  "safePeriod": "Best consumed within X days",
  "recommendation": "Safe to Eat | Eat Today | Use Soon | Do Not Eat",
  "freshnessPct": 88,
  "confidencePct": 92,
  "suggestedRecipes": ["Recipe 1", "Recipe 2", "Recipe 3"]
}`;

    const resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 900,
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mime || "image/jpeg", data: base64 } },
            { type: "text", text: prompt }
          ]
        }]
      })
    });

    if (!resp.ok) {
      return res.json({ success: false, fallback: true, status: resp.status });
    }

    const data = await resp.json();
    let raw = data.content[0].text.trim()
      .replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    const s = raw.indexOf('{'), e = raw.lastIndexOf('}');
    if (s !== -1 && e !== -1) {
      const result = JSON.parse(raw.substring(s, e + 1));
      return res.json({ success: true, result });
    }

    return res.json({ success: false, fallback: true, message: "Invalid JSON from AI" });
  } catch (err) {
    return res.json({ success: false, fallback: true, error: err.message });
  }
});

/* DATA FILE */

const DATA_FILE =
    path.join(__dirname, "data.json");

/* HOME PAGE */

app.get("/", (req, res) => {

    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

/* SAVE HISTORY */

app.post("/save-history", (req, res) => {

    const newData = req.body;

    let history = [];

    // Read Existing Data

    if(fs.existsSync(DATA_FILE)){

        const fileData =
            fs.readFileSync(DATA_FILE);

        history = JSON.parse(fileData);
    }

    // Add Date

    newData.date =
        new Date().toLocaleDateString();

    // Add History

    history.push(newData);

    // Save Data

    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(history, null, 2)
    );

    res.json({

        success:true,

        message:"History Saved Successfully"

    });
});

/* GET HISTORY */

app.get("/history", (req, res) => {

    let history = [];

    if(fs.existsSync(DATA_FILE)){

        const fileData =
            fs.readFileSync(DATA_FILE);

        history = JSON.parse(fileData);
    }

    res.json(history);
});

/* WASTE ANALYTICS */

app.get("/waste-report", (req, res) => {

    let history = [];

    if(fs.existsSync(DATA_FILE)){

        const fileData =
            fs.readFileSync(DATA_FILE);

        history = JSON.parse(fileData);
    }

    let spoiledCount = 0;

    let tomatoWaste = 0;

    let appleWaste = 0;

    let bananaWaste = 0;

    history.forEach(item => {

        if(item.status === "Spoiled"){

            spoiledCount++;

            if(item.food === "Tomato"){

                tomatoWaste++;
            }

            if(item.food === "Apple"){

                appleWaste++;
            }

            if(item.food === "Banana"){

                bananaWaste++;
            }
        }
    });

    res.json({

        totalSpoiledFoods: spoiledCount,

        tomatoWaste,

        appleWaste,

        bananaWaste,

        message:
        "Reduce over-purchasing to minimize food waste."

    });
});

/* NOTIFICATION API */

app.get("/notification", (req, res) => {

    res.json({

        title:"FreshAI Alert",

        message:
        "Some foods may spoil within 1 day. Check your storage conditions."

    });
});

/* SERVER */

app.listen(PORT, () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );
});