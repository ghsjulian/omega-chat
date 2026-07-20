const userModel = require("../models/user.model");
const { compareHashed } = require("../functions/password-hashing");
const { createJWT, setCookie } = require("../functions/jwt-token-generator");
const generateStreamToken = require("../libs/get-stream-token")


const loginController = async (req, res) => {
	try {
		if (!req?.body?.email || !req?.body?.password) {
			return res.status(404).json({
				success: false,
				message: "User credentials required"
			});
		}
		const { email, password } = req.body;

		// 1. Validation
		if (!email) throw new Error("Email Address Required");
		if (!password) throw new Error("Password Required");

		// 2. User Lookup (Include password for comparison)
		const user = await userModel.findOne({ email });
		if (!user) throw new Error("Invalid Login Details");

		// 3. Password Verification
		const isHashedMatched = await compareHashed(password, user.password);
		if (!isHashedMatched)
			throw new Error("Wrong Email Address Or Password");

		// 5. Generate Token
		const token = await createJWT({
			_id: user._id,
			name: user.name,
			email: user.email
		});
		setCookie(res, token);
		// 7. Success Response (Exclude sensitive data)
		const userResponse = user.toObject();
		delete userResponse.password;
		delete userResponse.role;
		delete userResponse.email;

		const streamToken = generateStreamToken(user._id);

		return res.status(200).json({
			success: true,
			error: false,
			user: userResponse,
			appToken: token,
			streamToken,
			message: "Logged in successfully"
		});
	} catch (error) {
		return res.status(403).json({
			success: false,
			error: true,
			message: error.message || "Unexpected Server Error"
		});
	}
};

module.exports = loginController;
