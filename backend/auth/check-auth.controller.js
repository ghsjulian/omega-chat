const userModel = require("../models/user.model");
const { decodeJWT } = require("../functions/jwt-token-generator");

const checkAuth = async (req, res, next) => {
	try {
		const token = req?.cookies?.omega_chat || null;
		if (!token) throw new Error("No token provided");
		// Decode token
		const decoded = await decodeJWT(token);

		if (!decoded || !decoded._id) {
			throw new Error("Unauthorized - invalid user token");
		}
		// Check user exists
		const user = await userModel.findById(decoded._id).select("-password -role -email");
		if (!user) throw new Error("User not found");
		// Set user in request

		return res.status(200).json({
			user,
			success: true,
			message: "Authentication successfully"
		});
	} catch (err) {
		console.error("Error:", err.message);
		return res.status(403).json({
			success: false,
			message: err.message || "Unexpected server error"
		});
	}
};

module.exports = checkAuth;
