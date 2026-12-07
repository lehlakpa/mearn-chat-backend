import mongoose from "mongoose";
import Order from "../models/Order.js";
import connectDB from "./database.js";
import { validateSecrets } from "./security.js";

let initializationPromise;
let initialized = false;

export async function ensureApiReady(req, res, next) {
    // The local listener owns startup and returns 503 until initialization ends.
    if (req.app.locals.isReady) {
        if (!req.app.locals.isReady()) {
            return res.status(503).json({ success: false, message: "Service is not ready. Please try again shortly." });
        }
        return next();
    }

    try {
        validateSecrets();
        if (initialized && mongoose.connection.readyState === 1) return next();
        if (initialized) {
            initialized = false;
            initializationPromise = undefined;
        }

        if (!initializationPromise) {
            initialized = false;
            initializationPromise = (async () => {
                await connectDB();
                await Order.init();
                initialized = true;
            })().catch(error => {
                initializationPromise = undefined;
                throw error;
            });
        }

        await initializationPromise;
        next();
    } catch (error) {
        next(error);
    }
}
