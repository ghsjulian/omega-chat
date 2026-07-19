import { create } from "zustand";
import { io } from "socket.io-client";

// Change this to match your backend environment URL
const SOCKET_SERVER_URL = "http://localhost:3000";

const useSocket = create((set, get) => ({
	// --- CORE STATES ---
	socket: null,
	isConnected: false,
	onlineUsers: [],
	messages: [],

	// --- CALLING STATES (AUDIO / VIDEO) ---
	callState: {
		isIncoming: false,
		isOutgoing: true, // Kept true for your self-testing environment execution
		isActive: false,
		callerId: "6a5a3d81adb8608abe93f9fb", 
		callerName: "Tanjim Chowdhury",
		callType: "video", 
		roomSignalData: null
	},

	// --- INITIALIZE & CONNECT SOCKET ---
	connectSocket: (userId, userName) => {
		// Prevent duplicate connections if already alive
		if (get().socket?.connected) return;

		const socket = io(SOCKET_SERVER_URL, {
			auth: { token: userId, name: userName },
			transports: ["websocket"],
			autoConnect: true
		});

		socket.on("connect", () => {
			set({ socket, isConnected: true });
			console.log("🌐 Omega Socket Connected Matrix: System Live");
		});

		socket.on("disconnect", () => {
			set({ isConnected: false });
			console.log("🛑 Omega Socket Disconnected");
		});

		// Listen for live online user roster updates
		socket.on("getOnlineUsers", users => {
			set({ onlineUsers: users });
			console.log("Online Users - ", users);
		});

		// Listen for incoming text / multimedia messages
		socket.on("newMessage", message => {
			set(state => ({ messages: [...state.messages, message] }));
		});

		// --- REAL-TIME CALL SYSTEM EVENT LISTENERS ---

		// 📞 Listen for incoming calls setup
		socket.on("incomingCall", ({ fromId, fromName, callType, signalData }) => {
			set({
				callState: {
					isIncoming: true,
					isOutgoing: false,
					isActive: false,
					callerId: fromId,
					callerName: fromName,
					callType: callType,
					roomSignalData: signalData
				}
			});
		});

		// 🎯 Listen for call acceptance synchronization
		socket.on("callAccepted", ({ signalData }) => {
			set(state => ({
				callState: {
					...state.callState,
					isActive: true,
					isOutgoing: false,
					roomSignalData: signalData
				}
			}));
		});

		// ❌ Listen for call rejection or sudden disconnection
		socket.on("callEnded", () => {
			get().resetCallState();
		});
	},

	// --- DISCONNECT SOCKET ---
	disconnectSocket: () => {
		const currentSocket = get().socket;
		if (currentSocket) {
			currentSocket.disconnect();
			set({ socket: null, isConnected: false, onlineUsers: [] });
		}
	},

	// --- CORE ACTIONS: MESSAGING ---
	sendMessage: (receiverId, messageData) => {
		const socket = get().socket;
		if (!socket) return console.error("Socket uninitialized");

		socket.emit("sendMessage", { receiverId, ...messageData });

		set(state => ({
			messages: [
				...state.messages,
				{ senderId: socket.id, ...messageData, timestamp: new Date() }
			]
		}));
	},

	// --- CORE ACTIONS: AUDIO / VIDEO CALL OPERATIONS ---

	// 1. Initiate Outgoing Call (Audio or Video)
	initiateCall: (targetUserId, targetUserName, type) => {
		const socket = get().socket;
		
		set({
			callState: {
				isIncoming: false,
				isOutgoing: true,
				isActive: false,
				callerId: targetUserId,
				callerName: targetUserName,
				callType: type,
				roomSignalData: null
			}
		});

		if (socket) {
			socket.emit("initiateCall", {
				targetUserId,
				callType: type
			});
		}
	},

	// 2. Accept Incoming Call
	acceptCall: () => {
		const socket = get().socket;
		const { callState } = get();
		if (!socket || !callState.callerId) return;

		set(state => ({
			callState: { ...state.callState, isActive: true, isIncoming: false }
		}));

		socket.emit("acceptCall", { toId: callState.callerId });
	},

	// 3. Reject or Hang Up Call
	endCall: () => {
		const socket = get().socket;
		const { callState } = get();
		if (socket && callState.callerId) {
			socket.emit("endCall", { toId: callState.callerId });
		}
		get().resetCallState();
	},

	// Reset local state variables
	resetCallState: () => {
		set({
			callState: {
				isIncoming: false,
				isOutgoing: false,
				isActive: false,
				callerId: null,
				callerName: "",
				callType: null,
				roomSignalData: null
			}
		});
	}
}));

export default useSocket;