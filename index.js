require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = process.env.MONGO_URI;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    const db = client.db("car-doctor");
    const usersCollection = db.collection("users");
    const blogsCollection = db.collection("blogs");
    const servisesCollection = db.collection("servises");

    // ================= BLOG ROUTES =================
    app.get("/blogs", async (req, res) => {
      const result = await blogsCollection.find().toArray();
      res.send(result);
    });

    // ================= SERVISES ROUTES =================
    app.get("/services", async (req, res) => {
      const result = await servisesCollection.find().toArray();
      res.send(result);
    });

    app.get("/services/:id", async (req, res) => {
        const id = req.params.id;
        const result = await servisesCollection.findOne({ _id: new ObjectId(id)});
        res.send(result);
    });

    // ================= AUTH ROUTES =================
    // Register (Sign Up)
    app.post("/auth/signup", async (req, res) => {
      const { name, email, password } = req.body;

      const existingUser = await usersCollection.findOne({ email });
      if (existingUser) {
        return res.status(400).send({ message: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = { name, email, password: hashedPassword };
      const result = await usersCollection.insertOne(newUser);

      res.send({ message: "User registered successfully", result });
    });

    // Login (Sign In)
    app.post("/auth/login", async (req, res) => {
      const { email, password } = req.body;

      const user = await usersCollection.findOne({ email });
      if (!user) {
        return res.status(400).send({ message: "User not found" });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).send({ message: "Invalid credentials" });
      }

      res.send({ message: "Login successful" });
    });

    // ================= HEALTH CHECK =================
    app.get("/", (req, res) => {
      res.send("Server is running...");
    });

    console.log("MongoDB Connected 🚀");
  } catch (err) {
    console.error(err);
  }
}
run().catch(console.dir);

// Server listen
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
