const userModel = require("../models/user.model");
const { createHash } = require("../functions/password-hashing");
const { createJWT, setCookie } = require("../functions/jwt-token-generator");
const syncUserWithStream = require("../libs/stream-user")


const signupController = async (req, res) => {
	try {
		const { name, email, password } = req.body;

		if (!name || !email || !password)
			throw new Error("All fields are required");
		const existUser = await userModel.findOne({
			email: email.trim()
		});
		if (existUser) throw new Error("User Already Registered");
		const hash = await createHash(password.trim());
		const newUser = new userModel({
			name: name.trim(),
			email: email.trim(),
			password: hash,
			role: "USER",
			cover: "",
			avatar: "",
			location: "",
			followers: []
		});
		const URLSafeName = encodeURIComponent(newUser.name);
		const userAvatar = `https://getstream.io/random_png/?id=${newUser._id}&name=${URLSafeName}`
		newUser.avatar = userAvatar
		await syncUserWithStream({
		    id : newUser?._id,
		    name : newUser?.name,
		    image : userAvatar
		})
		await newUser.save();
		const user = await userModel
			.findOne({ email })
			.select("-password -role -email");
		const token = await createJWT({
			_id: newUser._id,
			name: name.trim(),
			email: email.trim(),
			avatar : userAvatar
		});
		/*
		res.cookie("allbizz", token, {
			httpOnly: true, // Prevents JavaScript access (Anti-XSS)
			secure: true, // Required for SameSite: 'none' (Forces HTTPS)
			sameSite: "none", // Allows cross-origin cookies (Essential for Vercel/Render)
			maxAge: 7 * 24 * 60 * 60 * 1000, // 7 Days in milliseconds
			path: "/"
		});
		*/
		setCookie(res, token);
		return res.status(201).json({
			success: true,
			user,
			message: "Account Created Successfully"
		});
	} catch (error) {
		return res.status(403).json({
			success: false,
			message: error.message || "Server Error - 403"
		});
	}
};

module.exports = signupController;
