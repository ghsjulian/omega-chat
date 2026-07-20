const { StreamChat } = require('stream-chat');

// Initialize Stream using your server-side environment variables
const streamClient = StreamChat.getInstance(
  process.env.STREAM_API_KEY, 
  process.env.STREAM_API_SECRET
);

 const generateStreamToken = (userId) => {
  try {
    if (!userId) {
      throw new Error("Cannot generate Stream token: A valid user ID is required.");
    }
    
    // Create a secure signature using the app's master API Secret key
    const token = streamClient.createToken(userId.toString());
    return token;
  } catch (error) {
    console.error("Error generating Stream authentication token:", error.message);
    throw error;
  }
};

module.exports = generateStreamToken