import { Router } from "express";
import { createTodo, deleteTodo, listTodos, updateTodo } from "../controllers/todo.controller.js";
import { requireAuth, requireCouple } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth, requireCouple);
router.get("/", listTodos);
router.post("/", createTodo);
router.put("/:id", updateTodo);
router.delete("/:id", deleteTodo);
export default router;
