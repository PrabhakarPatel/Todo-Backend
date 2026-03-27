const express = require("express");
const {
  createTodo,
  getAllTodos,
  singleTodoDelete,
  singleTodos,
  updateTodo,
} = require("../controller/todo");

const { isAuthenticated } = require("../controller/user");
const upload = require("../utils/multer");
const router = express.Router();

router.post("/", isAuthenticated, upload.array("images", 10), createTodo);

router.get("/", isAuthenticated, getAllTodos);

router
  .delete("/:todoId", singleTodoDelete)
  .get("/:todoId", singleTodos)
  .patch("/:todoId", updateTodo);
module.exports = router;
