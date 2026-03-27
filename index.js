const express = require("express");
const connectDB = require("./database/database");
const cookieparser = require("cookie-parser");
const morgan = require("morgan");
const cors = require("cors");

const path = require("path");
const user = require("./routes/user");
const todo = require("./routes/todo");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();
require("dotenv").config({ path: "./config/.env" });
app.use(cors());

connectDB(process.env.MONGO_URL);
app.use(morgan("dev"));
app.use(cookieparser());
app.use(express.json());

//created all routes
app.use("/my-uploads", express.static(path.join(__dirname, "my-uploads")));
app.use("/api/user", user);
app.use("/api/todo", todo);
// after all routes
app.use(errorMiddleware);
app.get("/", (req, res) => {
  res.send("Hello world");
});

app.listen(process.env.PORT, () => {
  console.log(`server is running at port ${process.env.PORT}`);
});
