import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { StreamChat } from "stream-chat";
import {
	Chat,
	Channel,
	Window,
	MessageList,
	MessageInput,
	MessageComposer,
	LoadingIndicator
} from "stream-chat-react";
import useAuth from "../store/useAuth";

// Stream Configuration Key
const API_KEY = "wn483tzgtpjw";
const chatClient = StreamChat.getInstance(API_KEY);

export default function ChatBox() {
	// Clean up wrapping double quotes from localStorage strings safely
	const rawStreamToken = localStorage.getItem("omega-stream-token");
	const streamToken = rawStreamToken
		? rawStreamToken.replace(/^"|"$/g, "")
		: null;
	const appToken = localStorage.getItem("omega-app-token");

	const { userId: targetUserId } = useParams(); // Extract target peer ID from URL parameters
	const { user } = useAuth(); // Extracting logged-in user session from hook
	const [clientReady, setClientReady] = useState(false);
	const [channel, setChannel] = useState(null);

	// Dynamic states for the target user's custom details
	const [peerName, setPeerName] = useState("Loading User...");
	const [peerAvatar, setPeerAvatar] = useState("");
	const [isOnline, setIsOnline] = useState(false);

	useEffect(() => {
		console.log("--- STREAM AUTH DEBUG ---");
		console.log("Current User ID:", user?._id);
		console.log("Stream Token Value:", streamToken);
		console.log("-------------------------");

		if (!user?._id || !streamToken || !targetUserId) return;

		if (
			streamToken === "undefined" ||
			streamToken === "null" ||
			streamToken.trim() === ""
		) {
			console.error(
				"CRITICAL: The loaded streamToken is invalid or empty!"
			);
			return;
		}

		let isCurrentConnection = true;

		const setupChat = async () => {
			try {
				if (chatClient.userID && chatClient.userID !== user._id) {
					await chatClient.disconnectUser();
				}

				if (!chatClient.userID) {
					await chatClient.connectUser(
						{
							id: user._id,
							name: user.name || "Anonymous User",
							image:
								user.avatar ||
								`https://getstream.io/random_png/?id=${user._id}`
						},
						streamToken
					);
				}

				if (!isCurrentConnection) return;

				const directMessageChannel = chatClient.channel("messaging", {
					members: [user._id, targetUserId],
					name: `Chat with ${targetUserId}`
				});

				await directMessageChannel.watch();

				if (isCurrentConnection) {
					setChannel(directMessageChannel);
					setClientReady(true);

					// Fetch live data of the peer member from channel state metrics
					const members = directMessageChannel.state.members;
					const peerData = members[targetUserId]?.user;

					if (peerData) {
						setPeerName(peerData.name || targetUserId);
						setPeerAvatar(
							peerData.image ||
								`https://getstream.io/random_png/?id=${targetUserId}`
						);
						setIsOnline(peerData.online || false);
					} else {
						setPeerName(targetUserId);
						setPeerAvatar(
							`https://getstream.io/random_png/?id=${targetUserId}`
						);
					}
				}
			} catch (error) {
				console.error("Frontend Stream Node Connection Failed:", error);
			}
		};

		setupChat();

		// Listen for status changes (online/offline) while chat is open
		const handleEvent = event => {
			if (event.user?.id === targetUserId) {
				if (event.type === "user.presence.changed") {
					setIsOnline(event.user.online);
				}
			}
		};

		chatClient.on(handleEvent);

		return () => {
			isCurrentConnection = false;
			setClientReady(false);
			setChannel(null);
			chatClient.off(handleEvent);
			(async () => {
				if (chatClient.userID) {
					await chatClient.disconnectUser();
				}
			})();
		};
	}, [user?._id, streamToken, targetUserId]);

	// Loading Screen Layout Matrix
	if (!clientReady || !channel) {
		return (
			<div className="flex items-center justify-center h-screen bg-slate-950 text-slate-200">
				<div className="text-center space-y-3">
					<LoadingIndicator size={40} />
					<p className="text-sm font-mono tracking-wider text-cyan-400 animate-pulse">
						ESTABLISHING ENCRYPTED STREAM CONNECTION...
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="chat-interface-wrapper flex items-center justify-center h-screen w-screen bg-slate-950 p-0 sm:p-4 antialiased overflow-hidden">
			{/* Responsive Outer Enclosure Node */}
			<div className="w-full max-w-4xl h-full sm:h-[85vh] bg-slate-900 border-0 sm:border border-slate-800 rounded-none sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col relative">
				{/* Chat wrapper provides base stream state definitions across layout elements */}
				<Chat client={chatClient} theme="str-chat__theme-dark">
					{/* Channel context safely encapsulating headers, panels, and stream inputs together */}
					<Channel channel={channel}>
						{/* Custom Responsive Navigation Header Layer */}
						<div className="custom-chat-header h-16 px-4 sm:px-6 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between flex-shrink-0 z-20">
							<div className="flex items-center space-x-3 min-w-0">
								<div className="relative flex-shrink-0">
									{peerAvatar ? (
										<img 
											src={peerAvatar} 
											alt={peerName} 
											className="w-10 h-10 rounded-xl object-cover border border-slate-700 bg-slate-800"
										/>
								      ) : (	
										<div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-mono font-bold uppercase tracking-wider shadow-md">
											{peerName.substring(0, 2)}
										</div>
									)}
									<span
										className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-slate-900 ${isOnline ? "bg-emerald-400" : "bg-slate-500"}`}
									/>
								</div>

								<div className="min-w-0">
									<h3 className="text-slate-100 font-semibold text-sm sm:text-base truncate leading-tight">
										{peerName}
									</h3>
									<p className="text-xs font-mono truncate mt-0.5 flex items-center space-x-1.5">
										<span
											className={`h-1.5 w-1.5 rounded-full ${isOnline ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`}
										/>
										<span
											className={
												isOnline
													? "text-emerald-400/90"
													: "text-slate-400"
											}
										>
											{isOnline
												? "Active Now"
												: "Offline"}
										</span>
									</p>
								</div>
							</div>

							{/* Right Controls Panel */}
							<div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
								<button
									onClick={() =>
										alert(
											`Initiating voice connection sequence to ${peerName}...`
										)
									}
									className="p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-slate-800/60 active:scale-95 transition-all duration-200 outline-none"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										fill="none"
										viewBox="0 0 24 24"
										strokeWidth={2}
										stroke="currentColor"
										className="w-5 h-5 sm:w-5.5 sm:h-5.5"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											d="M2.25 6.6221 2.25 12c0 5.385 4.365 9.75 9.75 9.75 1.157 0 2.271-.2 3.305-.566l1.204 1.204a.75.75 0 0 0 1.06-1.06l-1.204-1.204c.366-1.034.566-2.148.566-3.305l0-5.3779m-15.75-5.3779c0-1.157.2-2.271.566-3.305l1.204 1.204A9.716 9.716 0 0 0 12 2.25c1.157 0 2.271.2 3.305.566l1.204-1.204a.75.75 0 0 1 1.06 1.06l-1.204 1.204c.366 1.034.566 2.148.566 3.305"
										/>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											d="M14.25 9.75v-4.5a1.5 1.5 0 0 0-1.5-1.5h-4.5m6 6h4.5a1.5 1.5 0 0 0 1.5-1.5v-4.5M14.25 9.75 19.5 4.5M9.75 14.25H5.25A1.5 1.5 0 0 0 3 15.75v4.5m6-6v4.5a1.5 1.5 0 0 1-1.5 1.5h-4.5M9.75 14.25 4.5 19.5"
										/>
									</svg>
								</button>

								<button
									onClick={() =>
										alert(
											`Initiating video link to ${peerName}...`
										)
									}
									className="p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-slate-800/60 active:scale-95 transition-all duration-200 outline-none"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										fill="none"
										viewBox="0 0 24 24"
										strokeWidth={2}
										stroke="currentColor"
										className="w-5 h-5 sm:w-5.5 sm:h-5.5"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z"
										/>
									</svg>
								</button>
							</div>
						</div>

						{/* Stream Core Render Display Port */}
						<div className="flex-1 min-h-0 w-full relative flex flex-col">
							<Window>
								<MessageList />
								{/* In Stream v14+, the input component requires nesting like this */}
								<MessageInput>
									<MessageComposer
										placeholder={`Message ${peerName}...`}
									/>
								</MessageInput>
							</Window>
						</div>
					</Channel>
				</Chat>
			</div>
		</div>
	);
}
