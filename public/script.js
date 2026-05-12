function login(){

    let name = document.getElementById("name").value;

    let email = document.getElementById("email").value;

    if(name === "" || email === ""){

        alert("Please fill all fields");

        return;
    }

    localStorage.setItem("userName", name);

    window.location.href = "dashboard.html";
}

/* IMAGE PREVIEW */

document.addEventListener("DOMContentLoaded", () => {

    const foodImage =
        document.getElementById("foodImage");

    if(foodImage){

        foodImage.addEventListener("change", function(){

            const file = this.files[0];

            if(file){

                document.getElementById("preview").src =
                    URL.createObjectURL(file);
            }
        });
    }
});

/* ANALYZE FOOD */

function analyzeFood(){

    const foodImage =
        document.getElementById("foodImage");

    if(foodImage.files.length === 0){

        alert("Please upload image");

        return;
    }

    const fileName =
        foodImage.files[0].name.toLowerCase();

    const preview =
        document.getElementById("preview");

    /* DEFAULT VALUES */

    let food = "Unknown Food";

    let status = "Fresh";

    let shelf = "5 Days";

    let calories = "100 kcal";

    let vitamins =
        "Vitamin Information Not Available";

    let healthBenefit =
        "Healthy food option.";

    let bestForYou =
        "Good for today's meal.";

    let recipe =
        "Recipe suggestion not available.";

    let storage =
        "Store in cool place.";

    let recommendation =
        "Safe to Eat";

    let notification =
        "Food looks good today.";

    let wasteAnalysis =
        "No food waste detected this week.";

    /* ---------------- TOMATO ---------------- */

    if(fileName.includes("tomato")){

        food = "Tomato";

        calories = "18 kcal";

        vitamins =
            "Vitamin C, Vitamin K";

        healthBenefit =
            "Improves immunity and heart health.";

        bestForYou =
            "Best for salads and curries today.";

        recipe =
            "Tomato Soup, Pasta Sauce, Tomato Curry";

        storage =
            "Keep at room temperature away from sunlight.";

        if(
            fileName.includes("damaged") ||
            fileName.includes("rotten") ||
            fileName.includes("spoiled")
        ){

            status = "Spoiled";

            shelf = "0-1 Day";

            recommendation =
                "Do Not Eat";

            notification =
                "⚠ Tomato may spoil completely within 1 day.";

            wasteAnalysis =
                "You wasted 3 tomatoes this month. Buy smaller quantities next time.";

        }else{

            status = "Fresh";

            shelf = "6 Days";

            recommendation =
                "Good to Eat";

            notification =
                "✅ Tomato is fresh and safe today.";
        }
    }

    /* ---------------- APPLE ---------------- */

    else if(fileName.includes("apple")){

        food = "Apple";

        calories = "52 kcal";

        vitamins =
            "Vitamin C, Fiber";

        healthBenefit =
            "Supports digestion and skin health.";

        bestForYou =
            "Perfect healthy snack for today.";

        recipe =
            "Apple Juice, Apple Pie, Fruit Salad";

        storage =
            "Store inside refrigerator.";

        if(
            fileName.includes("damaged") ||
            fileName.includes("rotten")
        ){

            status = "Spoiled";

            shelf = "1 Day";

            recommendation =
                "Consume Soon";

            notification =
                "⚠ Apple freshness decreasing quickly.";

            wasteAnalysis =
                "Apple waste increased this week. Store apples in cooler areas.";

        }else{

            status = "Fresh";

            shelf = "7 Days";

            recommendation =
                "Healthy Fruit";

            notification =
                "✅ Apple is fresh and healthy.";
        }
    }

    /* ---------------- BANANA ---------------- */

    else if(fileName.includes("banana")){

        food = "Banana";

        calories = "89 kcal";

        vitamins =
            "Vitamin B6, Potassium";

        healthBenefit =
            "Provides instant energy.";

        bestForYou =
            "Best before workout or breakfast.";

        recipe =
            "Banana Shake, Smoothie, Pancakes";

        storage =
            "Keep away from fridge for better freshness.";

        if(
            fileName.includes("black") ||
            fileName.includes("rotten")
        ){

            status = "Spoiled";

            shelf = "1 Day";

            recommendation =
                "Do Not Eat";

            notification =
                "⚠ Banana may become unsafe tomorrow.";

            wasteAnalysis =
                "Banana wastage increased this month.";
        }

        else{

            status = "Fresh";

            shelf = "4 Days";

            recommendation =
                "Energy Rich";

            notification =
                "✅ Banana is fresh and energy rich.";
        }
    }

    /* ---------------- BURGER ---------------- */

    else if(fileName.includes("burger")){

        food = "Burger";

        calories = "295 kcal";

        vitamins =
            "Protein, Iron";

        healthBenefit =
            "Provides quick energy.";

        bestForYou =
            "Best as occasional fast food.";

        recipe =
            "Cheese Burger, Chicken Burger";

        storage =
            "Consume immediately after preparation.";

        shelf = "1 Day";

        recommendation =
            "Eat in Moderation";

        notification =
            "⚠ Fast food should be consumed fresh.";

        wasteAnalysis =
            "Fast food waste increased this week.";
    }

    /* ---------------- PIZZA ---------------- */

    else if(fileName.includes("pizza")){

        food = "Pizza";

        calories = "285 kcal";

        vitamins =
            "Calcium, Protein";

        healthBenefit =
            "Provides energy and calcium.";

        bestForYou =
            "Best for parties and gatherings.";

        recipe =
            "Veg Pizza, Cheese Pizza";

        storage =
            "Refrigerate leftovers immediately.";

        shelf = "1 Day";

        recommendation =
            "Best Served Hot";

        notification =
            "⚠ Pizza freshness lasts only one day.";

        wasteAnalysis =
            "Avoid ordering excess pizza to reduce waste.";
    }

    /* UPDATE UI */

    document.getElementById("resultImage").src =
        preview.src;

    document.getElementById("foodName").innerText =
        food;

    document.getElementById("foodStatus").innerText =
        status;

    document.getElementById("shelfLife").innerText =
        shelf;

    document.getElementById("calories").innerText =
        calories;

    document.getElementById("vitamins").innerText =
        vitamins;

    document.getElementById("healthBenefit").innerText =
        healthBenefit;

    document.getElementById("bestForYou").innerText =
        bestForYou;

    document.getElementById("recipe").innerText =
        recipe;

    document.getElementById("storage").innerText =
        storage;

    document.getElementById("recommendation").innerText =
        recommendation;

    document.getElementById("notification").innerText =
        notification;

    document.getElementById("wasteAnalysis").innerText =
        wasteAnalysis;

    document.querySelector(".result-card").style.display =
        "block";
}

/* SAVE HISTORY */

function saveHistory(){

    alert(
        "Food scan saved successfully!"
    );
}