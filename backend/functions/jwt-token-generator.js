const jwt = require("jsonwebtoken");

const createJWT = async (payload) => {
	const secretKey = process.env.SECRET_KEY;
	const expiresIn = process.env.EXPIRES_IN;
	return jwt.sign(payload, secretKey, { expiresIn });
};
const decodeJWT = async (token) => {
	try {
		const secretKey = process.env.SECRET_KEY;
		return jwt.verify(token, secretKey);
	} catch (err) {
		return null;
	}
};

const setCookie = (res, token) => {
	const isProd = process.env.NODE_ENV === "production";
	res.cookie("omega_chat", token, {
		httpOnly: true,
		secure: isProd,
		sameSite: isProd ? "none" : "lax",
		path: "/",
		maxAge: 30 * 24 * 60 * 60 * 1000,
	});
};

module.exports = { createJWT, decodeJWT, setCookie };
