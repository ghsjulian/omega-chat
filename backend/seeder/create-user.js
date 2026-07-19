const userModel = require("../models/user.model");
const { createHash } = require("../functions/password-hashing");

const createUser = async () => {
	try {
		const user = {
			name: "Ghs Julian",
			email: "ghsjulian@gmail.com",
			phone: "01710000001",
			password: await createHash("Ghs@1234"),
			role: "USER",
			cover: "",
			avatar: "",
			location: "",
			followers: []
		};
		// await userModel.deleteOne({email:"ghsjulian@gmail.com"})
		const existAdmin = await userModel.findOne({
			email: user.email
		});
		if (existAdmin) {
			console.log("\n[+] User Already Created");
			return;
		}
		await userModel.create(user);
		console.log("\n[+] User Created Successfully\n");
		return;
	} catch (error) {
		console.log("\n[!] Error while creating admin - ", error.message);
	}
};

module.exports = createUser;
