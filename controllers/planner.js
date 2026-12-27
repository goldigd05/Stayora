const Listing = require("../models/listing.js");
const PDFDocument = require("pdfkit");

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
    const hours = Math.min(place.visitHoursMax || place.visitHours || 3, HOURS_PER_DAY);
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

const plannerData = async (query) => {
  const city = typeof query.city === "string" ? query.city.trim() : "";
  const budget = typeof query.budget === "string" ? Number(query.budget) : NaN;
  const days = typeof query.days === "string" ? Number(query.days) : NaN;
  const people = typeof query.people === "string" ? Number(query.people) : NaN;
  const form = {
    city,
    budget: typeof query.budget === "string" ? query.budget : "",
    days: typeof query.days === "string" ? query.days : "2",
    people: typeof query.people === "string" ? query.people : "1",
  };

  let result = null;
  let error = "";

  if (Object.keys(query).length) {
    const whole = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
    if (!city || city.length > 100 || !whole(budget, 10000000) || !whole(days, 15) || !whole(people, 20)) {
      error = "Enter a city, a budget, 1 to 15 days and 1 to 20 people.";
    } else {
      const like = new RegExp(city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const places = await Listing.find({ $or: [{ location: like }, { state: like }] });
      if (!places.length) error = `No places found for "${city}" yet.`;
      else result = buildPlan(places, budget, days, people);
    }
  }

  return { form, result, error };
};

module.exports.showPlanner = async (req, res) => {
  const { form, result, error } = await plannerData(req.query);
  res.render("./planner.ejs", { form, result, error, appUrl: process.env.APP_URL || "" });
};

module.exports.downloadPdf = async (req, res) => {
  const { form, result, error } = await plannerData(req.query);
  if (error || !result?.days) {
    req.flash("error", error || "Create a valid trip plan before downloading it.");
    const query = new URLSearchParams({
      city: form.city,
      budget: form.budget,
      days: form.days,
      people: form.people,
    });
    return res.redirect(`/planner?${query.toString()}`);
  }

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", 'attachment; filename="stayora-trip-plan.pdf"');
  const doc = new PDFDocument({ margin: 52 });
  doc.pipe(res);
  const money = (amount) => `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;
  doc.fontSize(22).font("Helvetica-Bold").text("Stayora trip plan");
  doc.moveDown(0.5).fontSize(12).font("Helvetica")
    .text(`${form.city} | ${form.days} days | ${form.people} people`);
  doc.moveDown().font("Helvetica-Bold").text("Summary");
  doc.font("Helvetica")
    .text(`Your budget: ${money(form.budget)}`)
    .text(`Estimated cost: ${money(result.total)}`)
    .text(`Money left: ${money(result.left)}`);
  result.days.forEach((day, index) => {
    doc.moveDown().font("Helvetica-Bold").text(`Day ${index + 1}`);
    doc.font("Helvetica");
    if (!day.places.length) doc.text("Free day");
    day.places.forEach((place) => {
      doc.text(`${place.title} - ${place.ticket ? money(place.ticket * Number(form.people)) : "Free"}`);
    });
    doc.text(`Food and local travel: ${money(day.daily * Number(form.people))}`);
  });
  doc.moveDown().fontSize(9).text("This is an estimate. Hotel stay and travel to the city are not included.");
  doc.end();
};

module.exports.buildPlan = buildPlan;