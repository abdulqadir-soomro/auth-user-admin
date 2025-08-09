require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

async function fixDbAndAddAdmin() {
  try {
    // Connect to MongoDB
    const mongoUri =
      process.env.MONGO_URI || "mongodb://localhost:27017/user-auth-app";
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to MongoDB");
    console.log("Database:", mongoUri);

    // Get the database connection
    const db = mongoose.connection.db;

    // List all indexes on users collection
    console.log("📋 Current indexes on users collection:");
    const indexes = await db.collection("users").indexes();
    indexes.forEach((index) => {
      console.log("-", index.name, ":", index.key);
    });

    // Drop the problematic username index if it exists
    try {
      await db.collection("users").dropIndex("username_1");
      console.log("✅ Dropped username_1 index");
    } catch (error) {
      console.log("ℹ️  username_1 index not found or already dropped");
    }

    // Create proper indexes
    try {
      await db.collection("users").createIndex({ email: 1 }, { unique: true });
      console.log("✅ Created email unique index");
    } catch (error) {
      console.log("ℹ️  Email index already exists");
    }

    // Check if admin already exists
    const existingAdmin = await db
      .collection("users")
      .findOne({ email: "admin@example.com" });
    if (existingAdmin) {
      console.log("⚠️  Admin user already exists!");
      console.log("Email:", existingAdmin.email);
      console.log("Roles:", existingAdmin.roles);
      return;
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
    const hashedPassword = await bcrypt.hash("admin123", saltRounds);

    // Create admin user document
    const adminUser = {
      name: "Admin User",
      email: "admin@example.com",
      password: hashedPassword,
      roles: ["user", "admin"],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Insert admin user directly into MongoDB
    const result = await db.collection("users").insertOne(adminUser);

    console.log("✅ Admin user created successfully!");
    console.log("User ID:", result.insertedId);
    console.log("Email: admin@example.com");
    console.log("Password: admin123");
    console.log("Roles:", adminUser.roles);

    // Verify the user was created
    const createdUser = await db
      .collection("users")
      .findOne({ _id: result.insertedId });
    console.log("✅ Verification - User found:", createdUser.email);

    // Show final indexes
    console.log("📋 Final indexes on users collection:");
    const finalIndexes = await db.collection("users").indexes();
    finalIndexes.forEach((index) => {
      console.log("-", index.name, ":", index.key);
    });
  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

fixDbAndAddAdmin();
