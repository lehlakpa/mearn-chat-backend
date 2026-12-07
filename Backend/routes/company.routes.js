import express from "express";
import {
    createCompany,
    deleteCompany,
    getCompanies,
    getCompanyById,
    updateCompany,
} from "../controllers/company.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

// Company management is restricted to authenticated admins.
router.use(authMiddleware);

router.get("/", getCompanies);
router.get("/:id", getCompanyById);
router.post("/", createCompany);
router.patch("/:id", updateCompany);
router.delete("/:id", deleteCompany);

export default router;
