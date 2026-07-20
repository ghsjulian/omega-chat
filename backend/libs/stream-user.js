const { StreamChat } = require("stream-chat");

// Initialize Stream using your server-side configuration variables
const streamClient = StreamChat.getInstance(
	process.env.STREAM_API_KEY,
	process.env.STREAM_API_SECRET
);


 const syncUserWithStream = async userData => {
	try {
		if (!userData.id || !userData.name) {
			throw new Error(
				"Missing required fields: 'id' and 'name' are required to sync with Stream."
			);
		}
		// Format the payload safely
		const userPayload = {
			id: userData.id,
			name: userData.name,
			role: "user",
			image:
				userData.image
		};

		// Push profile configuration parameters to Stream's secure cloud database
		const response = await streamClient.upsertUser(userPayload);

		console.log(
			`Successfully synced user ${userData.id} with custom/random avatar.`
		);
		return response;
	} catch (error) {
		console.error(
			"Failed to upsert user on GetStream backend:",
			error.message
		);
		throw error;
	}
};


module.exports = syncUserWithStream