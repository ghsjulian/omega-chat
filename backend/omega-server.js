require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const { createServer } = require("node:http");
const { Server } = require("socket.io");
const cors = require("cors");
const path = require("node:path");

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3000;

/* --- MODULES --- */
const logger = require("./utils/logger");
const connectDB = require("./db/db");
const initializeSocket = require("./socket/socket");
const authRoutes = require("./routes/auth.routes");

/* --- MIDDLEWARES --- */
app.use(
	cors({
		origin: process.env.CORS_URL || "*",
		methods: ["GET", "POST", "PUT", "DELETE"],
		credentials: true
	})
);
app.set("trust proxy", 1);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* --- HEALTH DIAGNOSTIC CHECK --- */
app.get("/health", (req, res) => {
	res.status(200).json({ status: "online", uptime: process.uptime() });
});

/* --- MOUNT AUTH API ROUTER --- */
app.use("/api/auth",authRoutes);

/* --- GLOBAL ERROR HANDLING FALLBACK --- */
app.use((err, req, res, next) => {
	const status = err.status || 500;
	logger.error(`Server Error Intercepted: ${err.message}`);
	res.status(status).json({
		success: false,
		message: err.message || "Internal server error"
	});
});

/* --- SERVER BOOTSTRAPPING --- */

const io = new Server(httpServer, {
	cors: { origin: process.env.CORS_URL || "*", methods: ["GET", "POST"] }
});

const startServer = async () => {
	try {
		console.clear();
		await connectDB();
		initializeSocket(io);
		logger.success("Socket.io initialized successfully.");

		httpServer.listen(PORT, () => {
			logger.success(`Omega Engine online on port: ${PORT}`);
		});
	} catch (error) {
		logger.error("Failed to initiate server environment:", error);
		process.exit(1);
	}
};

startServer();
