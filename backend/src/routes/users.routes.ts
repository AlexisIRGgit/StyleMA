import { Router } from "express";
import { getUsers, getUserById, updateUser, deleteUser } from "../controllers/users.controller";
import { authenticate, authorize } from "../middlewares/auth";

const router = Router();

router.use(authenticate);

router.get("/", authorize("ADMIN", "MANAGER"), getUsers);
router.get("/:id", authorize("ADMIN", "MANAGER"), getUserById);
router.put("/:id", authorize("ADMIN"), updateUser);
router.delete("/:id", authorize("ADMIN"), deleteUser);

export default router;
