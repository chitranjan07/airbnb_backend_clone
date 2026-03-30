require('dotenv').config();
const mongoose = require('mongoose');

const connectDB = require('../config/database');
const Property = require('../models/property.model');
const User = require('../models/user.model');

const seed = async () => {
  await connectDB();

  await Property.deleteMany();
  await User.deleteMany();

  const user = await User.create({
    name: "Test User",
    email: "test@test.com",
    password: "123456"
  });

  const properties = await Property.insertMany([
    {
      title: "Beach Villa",
      city: "Goa",
      price: 5000,
      host: user._id
    },
    {
      title: "Mountain Cabin",
      city: "Manali",
      price: 3000,
      host: user._id
    }
  ]);

  console.log("✅ Seeded data");
  process.exit();
};

seed();