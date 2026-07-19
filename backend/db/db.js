const mongoose = require("mongoose");
const logger = require("../utils/logger");

let isConnecting = false;
let listenersAttached = false;

const connectDB = async () => {
	try {
		// Already connected
		if (mongoose.connection.readyState === 1) {
			logger.info("MongoDB connection already active.");
			return mongoose.connection;
		}

		// Prevent multiple simultaneous connection attempts
		if (isConnecting) {
			return mongoose.connection;
		}

		const { MONGO_URI, DB_NAME, NODE_ENV } = process.env;

		if (!MONGO_URI) {
			throw new Error("MONGO_URI environment variable is missing.");
		}

		isConnecting = true;

		await mongoose.connect(MONGO_URI, {
			dbName: DB_NAME,

			// Performance
			autoIndex: NODE_ENV !== "production",
			maxPoolSize: 20,
			minPoolSize: 5,
			maxIdleTimeMS: 30000,

			// Timeouts
			serverSelectionTimeoutMS: 10000,
			socketTimeoutMS: 45000,
			connectTimeoutMS: 10000,

			// Heartbeat
			heartbeatFrequencyMS: 10000
		});

		isConnecting = false;

		logger.success(
			` MongoDB Connected (${mongoose.connection.host}/${mongoose.connection.name}) \n`
		);

		if (!listenersAttached) {
			listenersAttached = true;

			mongoose.connection.on("connected", () => {
				logger.success("MongoDB connection established.");
			});

			mongoose.connection.on("reconnected", () => {
				logger.info("MongoDB connection restored.");
			});

			mongoose.connection.on("disconnected", () => {
				logger.warn("MongoDB connection lost.");
			});

			mongoose.connection.on("error", err => {
				logger.error(`MongoDB Error: ${err.message}`);
			});

			process.once("SIGINT", shutdown);
			process.once("SIGTERM", shutdown);
		}

		return mongoose.connection;
	} catch (err) {
		isConnecting = false;
		logger.error(`MongoDB Connection Failed: ${err.message}`);
		throw err;
	}
};

const shutdown = async () => {
	try {
		await mongoose.connection.close(false);
		logger.info("MongoDB connection closed gracefully.");
		process.exit(0);
	} catch (err) {
		logger.error(`Failed to close MongoDB connection: ${err.message}`);
		process.exit(1);
	}
};

module.exports = connectDB;
