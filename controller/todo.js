const asyncHandler = require("../middleware/asyncHandler");
const Todo = require("../models/todo");
const User = require("../models/user");
const redisClient = require("../utils/redis");
const ApiError = require("../utils/apiError");
const mongoose = require("mongoose");
const createTodo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  console.log(title, description);

  if (!title || !description) {
    // return res.status(400).json({
    //   success: false,
    //   message: "all fields are required",
    // });
    throw new ApiError(400, "galat ha bhai");
  }
  const user = await User.findById(req.user.userId);
  // console.log(user);
  if (!user) {
    // return res.status(404).json({
    //   success: false,
    //   message: "user not found",
    // });
    throw new ApiError(404, "user not found");
  }
  const safeFolder = user.name.replace(/\s+/g, "-").toLowerCase();
  console.log(req.files);
  const imagePaths =
    req.files && req.files.length > 0
      ? req.files.map(
          (file) =>
            `http://localhost:${process.env.PORT}/my-uploads/${safeFolder}/${file.filename}`,
        )
      : [];

  // console.log(imagePaths);

  const todo = await Todo.create({
    title,
    description,
    image: imagePaths,
  });
  await redisClient.del("todos");

  res.status(201).json({
    success: true,
    message: "todo created successfully",
    todo,
  });
});
const getAllTodos = asyncHandler(async (req, res) => {
  const cacheKey = "todos";
  const cachedData = await redisClient.get(cacheKey);

  if (cachedData) {
    return res.status(200).json({
      success: true,
      source: "cache",
      message: "fetched from cache",
      Todos: JSON.parse(cachedData),
    });
  }

  const Todos = await Todo.find();

  if (!Todos) {
    // return res.status(400).json({
    //   success: false,
    //   message: "no todo present in database",
    // });
    throw new ApiError(400, "No todo present in database");
  }

  await redisClient.setEx(cacheKey, 60, JSON.stringify(Todos));
  res.status(200).json({
    success: true,
    message: "fetched all yours todos",
    Todos,
  });
});
const singleTodos = asyncHandler(async (req, res) => {
  // try {
  const { todoId } = req.params;
  console.log(todoId);

  const cacheKey = `todo:${todoId}`;

  const cachedData = await redisClient.get(cacheKey);

  if (cachedData) {
    return res.status(200).json({
      success: true,
      source: "cache",
      message: "fetched from cache",
      Todo: JSON.parse(cachedData),
    });
  }
  if (!mongoose.Types.ObjectId.isValid(todoId)) {
    // return res.status(400).json({
    //   success: false,
    //   message: "wrong TodoId",
    // });
    throw new ApiError(400, "wrong TodoId");
  }

  const todo = await Todo.findById(todoId);

  if (!todo) {
    // return res.status(400).json({
    //   success: false,
    //   message: "todo not present",
    // });
    throw new ApiError(400, "todo not present");
  }
  await redisClient.setEx(cacheKey, 60, JSON.stringify(todo));
  res.status(200).json({
    success: true,
    message: "successfully fetched todo",
    todo,
  });
  // } catch (error) {
  //   return res.status(500).json({
  //     success: false,
  //     message: "Internal Server Error",
  //   });
  // }
});

const singleTodoDelete = asyncHandler(async (req, res) => {
  // try {
  const { todoId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(todoId)) {
    // return res.status(400).json({
    //   success: false,
    //   message: "Wrong Todo Id",
    // });
    throw new ApiError(400, "Wrong Todo Id");
  }
  const todo = await Todo.findByIdAndDelete(todoId);
  await redisClient.del("todos");
  await redisClient.del(`todo:${todoId}`);
  res.status(200).json({
    success: true,
    message: "Deleted Todo Successfully",
    todo,
  });
  // } catch (error) {
  //   return res.status(500).json({
  //     success: false,
  //     message: "internal Server Error",
  //   });
  // }
});

const updateTodo = asyncHandler(async (req, res) => {
  const { title: newtitle } = req.body;
  // try {
  const { todoId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(todoId)) {
    // return res.status(400).json({
    //   success: false,
    //   message: "provide todo Id",
    // });
    throw new ApiError(400, "provide todo Id");
  }
  const todo = await Todo.findById(todoId);

  //   const updatedTodo = await Todo.findByIdAndUpdate(
  //   todoId,
  //   { title: newTitle },
  //   { new: true } // returns updated document
  // ); best pratice to that
  if (!todo) {
    // return res.status(400).json({
    //   success: false,
    //   message: "cant find the todo",
    // });
    throw new ApiError(400, "cant find the todo");
  }
  const updatedTodo = await todo.updateOne({
    title: newtitle,
  });

  await redisClient.del("todos");
  await redisClient.del(`todo:${todoId}`);
  res.status(200).json({
    success: true,
    message: "todo updated successfully",
    updatedTodo,
  });
  // } catch (error) {
  //   return res.status(500).json({
  //     success: false,
  //     message: "internal Server Error",
  //   });
  // }
});

module.exports = {
  createTodo,
  getAllTodos,
  singleTodos,
  singleTodoDelete,
  updateTodo,
};
