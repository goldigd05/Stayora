process.env.NODE_ENV = "test";
process.env.SECRET = "stayora-test-session-secret";

jest.mock("dotenv", () => ({ config: jest.fn() }));
jest.mock("@mapbox/mapbox-sdk/services/geocoding", () =>
  jest.fn(() => ({ forwardGeocode: jest.fn() }))
);

const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;
let app;
let User;
let Listing;
let Review;

jest.setTimeout(120000);

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create({ binary: { version: "8.0.12" } });
  process.env.MONGO_URL = mongoServer.getUri();
  await mongoose.connect(process.env.MONGO_URL);
  app = require("../app.js");
  User = require("../models/user.js");
  Listing = require("../models/listing.js");
  Review = require("../models/review.js");
  await Promise.all([User.syncIndexes(), Listing.syncIndexes(), Review.syncIndexes()]);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Listing.deleteMany({}),
    Review.deleteMany({}),
  ]);
});

const register = async (agent, username = "traveler") => {
  await agent
    .post("/signup")
    .type("form")
    .send({
      username,
      email: `${username}@example.test`,
      password: "test-password-123",
    })
    .expect(302);
};

const createPlace = (owner, overrides = {}) =>
  Listing.create({
    title: "Amber Fort",
    description: "A historic fort in Jaipur.",
    location: "Jaipur",
    state: "Rajasthan",
    ticket: 100,
    foodCost: 200,
    localCost: 100,
    visitHours: 3,
    owner: owner._id,
    ...overrides,
  });

describe("authentication and permissions", () => {
  test("signs up, keeps the session, and logs out", async () => {
    const agent = request.agent(app);

    await register(agent);
    await agent.get("/dashboard").expect(200);
    await agent.post("/logout").expect(302).expect("Location", "/listings");
    await agent.get("/dashboard").expect(302).expect("Location", "/login");
  });

  test("invalidates all sessions after a password change", async () => {
    const activeSession = request.agent(app);
    const otherSession = request.agent(app);
    await register(activeSession, "password-owner");
    await otherSession
      .post("/login")
      .type("form")
      .send({ username: "password-owner", password: "test-password-123" })
      .expect(302);

    await activeSession
      .post("/settings/password")
      .type("form")
      .send({
        currentPassword: "test-password-123",
        newPassword: "new-test-password-456",
        confirmPassword: "new-test-password-456",
      })
      .expect(302)
      .expect("Location", "/login");

    await activeSession.get("/dashboard").expect(302).expect("Location", "/login");
    await otherSession.get("/dashboard").expect(302).expect("Location", "/login");

    const freshSession = request.agent(app);
    await freshSession
      .post("/login")
      .type("form")
      .send({ username: "password-owner", password: "new-test-password-456" })
      .expect(302);
    await freshSession.get("/dashboard").expect(200);
  });

  test("requires login and prevents non-owners from editing or deleting a place", async () => {
    const ownerAgent = request.agent(app);
    const otherAgent = request.agent(app);
    await register(ownerAgent, "owner");
    await register(otherAgent, "visitor");

    const owner = await User.findOne({ username: "owner" });
    const place = await createPlace(owner);

    await request(app)
      .get(`/listings/${place._id}/edit`)
      .expect(302)
      .expect("Location", "/login");
    await ownerAgent.get(`/listings/${place._id}/edit`).expect(200);
    await otherAgent.get(`/listings/${place._id}/edit`).expect(302);
    await otherAgent.delete(`/listings/${place._id}`).expect(302);

    expect(await Listing.exists({ _id: place._id })).toBeTruthy();
  });
});

describe("reviews", () => {
  test("allows only one review per user and place", async () => {
    const agent = request.agent(app);
    await register(agent, "reviewer");
    const author = await User.findOne({ username: "reviewer" });
    const place = await createPlace(author);
    const review = { rating: "5", comment: "A wonderful place to visit", amountSpent: "850" };

    await agent
      .post(`/listings/${place._id}/reviews`)
      .type("form")
      .send({ review })
      .expect(302);
    await agent
      .post(`/listings/${place._id}/reviews`)
      .type("form")
      .send({ review })
      .expect(302);

    const savedReviews = await Review.find({ place: place._id });
    expect(savedReviews).toHaveLength(1);
    expect(savedReviews[0].amountSpent).toBe(850);
  });
});

describe("budget planner", () => {
  test("builds a plan for valid input and reports invalid ranges", async () => {
    const owner = await User.create({ username: "host", email: "host@example.test" });
    await createPlace(owner);

    const valid = await request(app)
      .get("/planner")
      .query({ city: "Jaipur", budget: 1000, days: 1, people: 1 })
      .expect(200);
    expect(valid.text).toContain("Summary");
    expect(valid.text).toContain("Amber Fort");

    const invalid = await request(app)
      .get("/planner")
      .query({ city: "Jaipur", budget: 1000, days: 16, people: 1 })
      .expect(200);
    expect(invalid.text).toContain("Enter a city, a budget, 1 to 15 days and 1 to 20 people.");
  });
});
