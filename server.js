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

/* DATA FILE */

const DATA_FILE =
    path.join(__dirname, "data.json");

/* HOME PAGE */

app.get("/", (req, res) => {

    res.sendFile(
        path.join(__dirname, "public", "login.html")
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