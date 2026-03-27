const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const createUser = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all the fields",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "User Already Exists",
      });
    }
    // console.log(1);
    const hashedPassword = await bcrypt.hash(password, 10);
    // console.log(2);
    // const user = await User.create({
    //   name,
    //   email,
    //   password: hashedPassword,
    // });
    const user = new User({
      name,
      email,
      password: hashedPassword,
    });
    await user.save();
    res.status(201).json({
      success: true,
      message: "User created successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const allUsers = async (_, res) => {
  try {
    const user = await User.find().select("-password");
    console.log(user);
    res.status(200).json({
      success: true,
      message: "All users",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all the fields",
      });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }
    const comparePassword = await bcrypt.compare(password, user.password);
    if (!comparePassword) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }
    // console.log(user._id);
    console.log(process.env.JWT_SECRET);
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    console.log(token);
    return res
      .status(200)
      .cookie("token", token, {
        httpOnly: true,
        secure: false, // true in production (https)
      })
      .json({
        success: true,
        message: "Login successful",
      });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error" + error,
    });
  }
};
const isAuthenticated = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "token not found",
      });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = { userId: decoded.userId };
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "unauthorized",
    });
  }
};

const logout = async (req, res) => {
  const user = await User.findById(req.user.userId);
  return (
    res
      .status(200)
      //.clearCookie("token") best practice
      .cookie("token", "", { httpOnly: true, expires: new Date(0) })
      .json({
        success: true,
        message: "Logout sucessfully",
        user: {
          id: user._id,
          name: user.name,
        },
      })
  );
};
module.exports = { createUser, allUsers, loginUser, isAuthenticated, logout };
