process.env.NODE_ENV = "test";
process.env.SECRET = "stayora-test-session-secret";

jest.mock("dotenv", () => ({ config: jest.fn() }));
jest.mock("@mapbox/mapbox-sdk/services/geocoding", () =>
  jest.fn(() => ({ forwardGeocode: mockForwardGeocode }))
);

const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const mockForwardGeocode = jest.fn();

let mongoServer;
let app;
let User;
let Listing;
let Review;
let Feedback;
let cloudinary;

jest.setTimeout(120000);

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create({ binary: { version: "8.0.12" } });
  process.env.MONGO_URL = mongoServer.getUri();
  await mongoose.connect(process.env.MONGO_URL);
  app = require("../app.js");
  User = require("../models/user.js");
  Listing = require("../models/listing.js");
  Review = require("../models/review.js");
  Feedback = require("../models/feedback.js");
  cloudinary = require("../cloudConfig.js").cloudinary;
  await Promise.all([User.syncIndexes(), Listing.syncIndexes(), Review.syncIndexes(), Feedback.syncIndexes()]);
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
    Feedback.deleteMany({}),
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
  test("renders the travel-focused home page", async () => {
    const response = await request(app).get("/").expect(200);

    expect(response.text).toContain("Discover places.");
    expect(response.text).toContain("Plan your budget");
    expect(response.text).toContain("Recently added places");
    expect(response.text).not.toContain("Have a property or plot to sell?");
    expect(response.text).not.toContain("home-eyebrow");
  });

  test("shows place results as travel guides with per-person daily costs", async () => {
    const owner = await User.create({ username: "guide-host", email: "guide-host@example.test" });
    await createPlace(owner, { title: "City Palace", description: "Explore the historic palace.", price: 5000000 });

    const response = await request(app).get("/listings").expect(200);

    expect(response.text).toContain("Find places for your next trip");
    expect(response.text).toContain("Max daily budget per person");
    expect(response.text).toContain("Estimated daily cost");
    expect(response.text).toContain("₹400");
    expect(response.text).not.toContain("5000000");
    expect(response.text).toContain("View travel guide");
    expect(response.text).not.toContain("home-eyebrow");
  });

  test("signs up, keeps the session, and logs out", async () => {
    const agent = request.agent(app);

    await register(agent);
    await agent.get("/dashboard").expect(200);
    await agent.post("/logout").expect(302).expect("Location", "/listings");
    await agent.get("/dashboard").expect(302).expect("Location", "/login");
  });

  test("shows place and review management cards in the dashboard", async () => {
    const agent = request.agent(app);
    await register(agent, "dashboard-user");
    const user = await User.findOne({ username: "dashboard-user" });
    const place = await createPlace(user, { title: "City Palace" });
    const review = await Review.create({
      place: place._id,
      author: user._id,
      rating: 5,
      comment: "A lovely place to explore.",
    });
    place.reviews.push(review._id);
    await place.save();

    const response = await agent.get("/dashboard").expect(200);

    expect(response.text).toContain("Places shared");
    expect(response.text).toContain("Open guide");
    expect(response.text).toContain("Edit place");
    expect(response.text).toContain("Delete review");
    expect(response.text).toContain("City Palace");
    expect(response.text).not.toContain("home-eyebrow");
  });

  test("shows multi-photo previews on create and edit forms", async () => {
    const agent = request.agent(app);
    await register(agent, "photo-editor");
    const owner = await User.findOne({ username: "photo-editor" });
    const place = await createPlace(owner);

    const createForm = await agent.get("/listings/new").expect(200);
    expect(createForm.text).toContain('name="listing[images]"');
    expect(createForm.text).toContain('data-preview-target="image-previews"');
    expect(createForm.text).toContain("No photos selected yet.");

    const editForm = await agent.get(`/listings/${place._id}/edit`).expect(200);
    expect(editForm.text).toContain('data-preview-target="replacement-image-previews"');
    expect(editForm.text).toContain("Selecting new photos replaces the current set.");
  });

  test("uploads and stores every selected photo when creating a place", async () => {
    const agent = request.agent(app);
    await register(agent, "multi-photo-owner");

    mockForwardGeocode.mockReturnValue({
      send: async () => ({
        body: {
          features: [{ geometry: { type: "Point", coordinates: [75.8, 26.9] } }],
        },
      }),
    });

    let photoNumber = 0;
    const uploadSpy = jest.spyOn(cloudinary.uploader, "upload_stream").mockImplementation((options, callback) => {
      return {
        end: () => {
          photoNumber += 1;
          callback(null, {
            secure_url: `https://res.cloudinary.com/test/image/upload/photo-${photoNumber}.jpg`,
            public_id: `test-photo-${photoNumber}`,
          });
        },
      };
    });

    try {
      await agent
        .post("/listings")
        .field("listing[title]", "Two-photo travel guide")
        .field("listing[description]", "A place with two useful travel photos.")
        .field("listing[category]", "Historical")
        .field("listing[location]", "Jaipur")
        .field("listing[state]", "Rajasthan")
        .field("listing[country]", "India")
        .attach("listing[images]", Buffer.from("first photo"), {
          filename: "first.jpg",
          contentType: "image/jpeg",
        })
        .attach("listing[images]", Buffer.from("second photo"), {
          filename: "second.jpg",
          contentType: "image/jpeg",
        })
        .expect(302)
        .expect("Location", "/listings");

      const savedPlace = await Listing.findOne({ title: "Two-photo travel guide" });
      expect(savedPlace.images).toHaveLength(2);
      expect(savedPlace.images.map((photo) => photo.filename)).toEqual([
        "test-photo-1",
        "test-photo-2",
      ]);
      expect(savedPlace.image.filename).toBe("test-photo-1");
    } finally {
      uploadSpy.mockRestore();
    }
  });

  test("renders a swipeable gallery with thumbnails for multiple place photos", async () => {
    const owner = await User.create({ username: "photo-guide", email: "photo-guide@example.test" });
    const place = await createPlace(owner, {
      images: [
        { url: "https://images.example.test/place-one.jpg", filename: "place-one" },
        { url: "https://images.example.test/place-two.jpg", filename: "place-two" },
      ],
    });

    const response = await request(app).get(`/listings/${place._id}`).expect(200);

    expect(response.text).toContain('data-bs-touch="true"');
    expect(response.text).toContain('data-bs-slide-to="1"');
    expect(response.text).toContain('aria-label="Next photo"');
    expect(response.text).toContain('<span data-gallery-current>1</span> / 2');
    expect(response.text).toContain("Amber Fort photo 2");
    expect(response.text).not.toContain("home-eyebrow");

    const legacyPlace = await createPlace(owner, {
      images: [],
      image: { url: "https://images.example.test/legacy-cover.jpg", filename: "legacy-cover" },
    });
    const legacyResponse = await request(app).get(`/listings/${legacyPlace._id}`).expect(200);
    expect(legacyResponse.text).toContain("https://images.example.test/legacy-cover.jpg");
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

describe("about and contact pages", () => {
  test("describes Stayora as a trip guide and uses the email placeholder", async () => {
    const about = await request(app).get("/about").expect(200);
    expect(about.text).toContain("Good trips start with useful local information.");
    expect(about.text).toContain("Plan your budget");
    expect(about.text).not.toContain("property listing website");
    expect(about.text).not.toContain("home-eyebrow");

    const contact = await request(app).get("/contact").expect(200);
    expect(contact.text).toContain("goldigond44@gmail.com");
    expect(contact.text).not.toContain("hello@stayora.example");
    expect(contact.text).not.toContain("+91 00000 00000");
    expect(contact.text).not.toContain("guides@stayora.example");
    expect(contact.text).not.toContain("home-eyebrow");
  });
});

describe("feedback and new pages", () => {
  test("feedback requires login and hides unapproved feedback", async () => {
    await request(app)
      .post("/feedback")
      .type("form")
      .send({ rating: "5", message: "Useful trip planning information." })
      .expect(302)
      .expect("Location", "/login");

    const user = await User.create({ username: "feedback-user", email: "feedback-user@example.test" });
    await Feedback.create({
      user: user._id,
      rating: 5,
      message: "This suggestion has not been reviewed.",
      approved: false,
    });

    const response = await request(app).get("/about").expect(200);
    expect(response.text).not.toContain("This suggestion has not been reviewed.");
  });

  test("only admin can approve or delete feedback", async () => {
    const user = await User.create({ username: "feedback-author", email: "feedback-author@example.test" });
    const feedback = await Feedback.create({
      user: user._id,
      rating: 4,
      message: "Please add more travel details.",
      approved: false,
    });
    const visitor = request.agent(app);
    await register(visitor, "feedback-visitor");

    await visitor
      .post(`/admin/feedback/${feedback._id}/approve`)
      .expect(302);
    expect((await Feedback.findById(feedback._id)).approved).toBe(false);

    const adminAgent = request.agent(app);
    await adminAgent
      .post("/signup")
      .type("form")
      .send({
        username: "feedback-admin",
        email: "feedback-admin@example.test",
        password: "test-password-123",
      })
      .expect(302);
    await User.updateOne({ username: "feedback-admin" }, { isAdmin: true });

    await adminAgent
      .post(`/admin/feedback/${feedback._id}/approve`)
      .expect(302);
    expect((await Feedback.findById(feedback._id)).approved).toBe(true);

    await adminAgent
      .post(`/admin/feedback/${feedback._id}/delete`)
      .expect(302);
    expect(await Feedback.findById(feedback._id)).toBeNull();
  });

  test("privacy and terms pages return 200", async () => {
    await request(app).get("/privacy").expect(200);
    await request(app).get("/terms").expect(200);
  });

  test("city filter finds matching state and works with search", async () => {
    const owner = await User.create({ username: "state-owner", email: "state-owner@example.test" });
    await createPlace(owner, {
      title: "Jaipur City Palace",
      location: "Pink City",
      state: "Rajasthan",
    });

    const stateResult = await request(app).get("/listings").query({ city: "Rajasthan" }).expect(200);
    expect(stateResult.text).toContain("Jaipur City Palace");

    const combinedResult = await request(app)
      .get("/listings")
      .query({ city: "Rajasthan", q: "Palace" })
      .expect(200);
    expect(combinedResult.text).toContain("Jaipur City Palace");
  });
});
