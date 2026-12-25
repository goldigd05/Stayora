const Listing = require("../models/listing.js");

const HOURS_PER_DAY = 8;
const dailyCost = (p) => (p.foodCost || 0) + (p.localCost || 0); // ek aadmi, ek din

// Saste ticket wali places pehle bharta hai, jab tak budget aur ghante allow karein
const buildPlan = (places, budget, days, people) => {
  const cheapestDay = Math.min(...places.map(dailyCost));
  const plan = Array.from({ length: days }, () => ({ places: [], hours: 0, daily: cheapestDay }));
  const totalOf = () =>
    plan.reduce(
      (sum, d) => sum + (d.daily + d.places.reduce((t, p) => t + (p.ticket || 0), 0)) * people,
      0
    );

  const minimum = totalOf();
  if (minimum > budget) return { minimum };

  const sorted = [...places].sort((a, b) => (a.ticket || 0) - (b.ticket || 0));
  for (const place of sorted) {
    const hours = Math.min(place.visitHours || 3, HOURS_PER_DAY);
    for (const day of plan) {
      if (day.hours + hours > HOURS_PER_DAY) continue;
      const oldDaily = day.daily;
      day.daily = day.places.length ? Math.max(day.daily, dailyCost(place)) : dailyCost(place);
      day.places.push(place);
      if (totalOf() <= budget) {
        day.hours += hours;
        break;
      }
      day.places.pop();
      day.daily = oldDaily;
    }
  }

  const total = totalOf();
  return { days: plan, total, left: budget - total };
};

module.exports.showPlanner = async (req, res) => {
  const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
  const budget = Number(req.query.budget);
  const days = Number(req.query.days);
  const people = Number(req.query.people);
  const form = {
    city,
    budget: req.query.budget || "",
    days: req.query.days || "2",
    people: req.query.people || "1",
  };

  let result = null;
  let error = "";

  if (Object.keys(req.query).length) {
    const whole = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
    if (!city || !whole(budget, 10000000) || !whole(days, 15) || !whole(people, 20)) {
      error = "Enter a city, a budget, 1 to 15 days and 1 to 20 people.";
    } else {
      const like = new RegExp(city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const places = await Listing.find({ $or: [{ location: like }, { state: like }] });
      if (!places.length) error = `No places found for "${city}" yet.`;
      else result = buildPlan(places, budget, days, people);
    }
  }

  res.render("./planner.ejs", { form, result, error });
};