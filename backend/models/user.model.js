const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true
		},
		email: {
			type: String,
			required: true
		},
		location: {
			type: String,
			default: ""
		},
		avatar: {
			type: String,
			default: ""
		},
		cover : {
		   type : String ,
		   default : ""
		},
		password: {
			type: String,
			required: true
		},
		followers: {
			type: Array,
			default: []
		},
		role: {
			type: String,
			default: "USER"
		}
	},
	{
		timestamps: true
	}
);

const User = mongoose.model("User", userSchema);
module.exports = User;
