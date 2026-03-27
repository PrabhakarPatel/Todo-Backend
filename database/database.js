const mongoose = require("mongoose");

async function connectDB(mongoUrl) {
  try {
    console.log(mongoUrl);
    await mongoose.connect(mongoUrl);
    console.log("Database has been connected");
  } catch (error) {
    console.log(error);
  }
}

module.exports = connectDB;
