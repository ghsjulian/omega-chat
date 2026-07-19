/*----------------------------------------------------------------------------
   🛰️ OMEGA REAL-TIME WEB-RTC SIGNALING ENGINE & STATE MATRIX
----------------------------------------------------------------------------*/
const logger = require("../utils/logger");


// Production memory map tracking connection state pairs [userId -> socketId]
const userSocketMap = {};

const initializeSocket = (io) => {
	io.on("connection", (socket) => {
		const userId = socket.handshake.auth.token;
		const userName = socket.handshake.auth.name || "User";
		
		if (userId) {
			userSocketMap[userId] = socket.id;
		}
		console.log(`🌐 Node Linked: ${userName} Session -> ${socket.id}`);

		// 1. Route Connection Offers (SDP Offer)
		socket.on("initiateCall", ({ targetUserId, callType, signalData }) => {
			console.log(`[CALL INITIATED] Routing Offer from: ${socket.id}`);
			
			// Fall back to sender's own socket if target user isn't found or online (Self-Test mode)
			const targetSocketId = userSocketMap[targetUserId] || socket.id;
			
			io.to(targetSocketId).emit("incomingCall", {
				fromId: userId || socket.id,
				fromName: userName,
				callType: callType,
				signalData: signalData
			});
		});

		// 2. Route Connection Answers (SDP Answer)
		socket.on("acceptCall", ({ toId, signalData }) => {
			console.log(`[CALL ACCEPTED] Handshaking confirmed by: ${socket.id}`);
			
			const targetSocketId = userSocketMap[toId] || socket.id;
			
			io.to(targetSocketId).emit("callAccepted", {
				responderId: userId || socket.id,
				signalData: signalData
			});
		});

		// 3. Route Network Paths (ICE Candidates)
		socket.on("sendIceCandidate", ({ toId, candidate }) => {
			const targetSocketId = userSocketMap[toId] || socket.id;
			
			io.to(targetSocketId).emit("receiveIceCandidate", {
				senderId: userId || socket.id,
				candidate: candidate
			});
		});

		// 4. Handle Disconnection Triggers
		socket.on("endCall", ({ toId }) => {
			console.log(`[CALL TERMINATED] Dropping stream connections via: ${socket.id}`);
			const targetSocketId = userSocketMap[toId] || socket.id;
			io.to(targetSocketId).emit("callEnded");
		});

		socket.on("disconnect", () => {
			console.log(`🛑 Session closed for client: ${socket.id}`);
			if (userId && userSocketMap[userId] === socket.id) {
				delete userSocketMap[userId];
			}
		});
	});
};

module.exports = initializeSocket;