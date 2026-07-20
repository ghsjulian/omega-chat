import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { StreamChat } from "stream-chat";
import {
	Chat,
	Channel,
	Window,
	MessageList,
	MessageComposer,
	LoadingIndicator
} from "stream-chat-react";

// Local Custom Responsive Layouts & Stream V1 Core CSS
import "./ChatBox.css";

import useAuth from "../store/useAuth";

const API_KEY = "wn483tzgtpjw";
const chatClient = StreamChat.getInstance(API_KEY);

export default function ChatBox() {
	const rawStreamToken = localStorage.getItem("omega-stream-token");
	const streamToken = rawStreamToken
		? rawStreamToken.replace(/^"|"$/g, "")
		: null;

	const { userId: targetUserId } = useParams(); 
	const { user } = useAuth(); 
	const [clientReady, setClientReady] = useState(false);
	const [channel, setChannel] = useState(null);

	const [peerName, setPeerName] = useState("Loading User...");
	const [peerAvatar, setPeerAvatar] = useState("");
	const [isOnline, setIsOnline] = useState(false);

	useEffect(() => {
		if (!user?._id || !streamToken || !targetUserId) return;

		if (streamToken === "undefined" || streamToken === "null" || streamToken.trim() === "") {
			console.error("CRITICAL: The loaded streamToken is invalid or empty!");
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
							image: user.avatar || `https://getstream.io/random_png/?id=${user._id}`
						},
						streamToken
					);
				}

				if (!isCurrentConnection) return;

				const directMessageChannel = chatClient.channel("messaging", {
					members: [user._id, targetUserId]
				});

				await directMessageChannel.watch();

				if (isCurrentConnection) {
					setChannel(directMessageChannel);
					setClientReady(true);

					const members = directMessageChannel.state.members;
					const peerData = members[targetUserId]?.user;

					if (peerData) {
						setPeerName(peerData.name || targetUserId);
						setPeerAvatar(peerData.image || `https://getstream.io/random_png/?id=${targetUserId}`);
						setIsOnline(peerData.online || false);
					} else {
						setPeerName(targetUserId);
						setPeerAvatar(`https://getstream.io/random_png/?id=${targetUserId}`);
					}
				}
			} catch (error) {
				console.error("Frontend Stream Node Connection Failed:", error);
			}
		};

		setupChat();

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

	if (!clientReady || !channel) {
		return (
			<div className="chat-loading-screen">
				<div className="loading-content-frame">
					<LoadingIndicator size={40} />
					<p className="loading-text">
						ESTABLISHING ENCRYPTED STREAM CONNECTION...
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="chat-interface-wrapper">
			<div className="chat-outer-container">
				<Chat client={chatClient} theme="str-chat__theme-dark">
					<Channel channel={channel}>
						
						{/* Custom Header with Direct-Call Triggers */}
						<div className="custom-chat-header">
							<div className="header-left-panel">
								
								<div className="avatar-container">
									<img 
										src={peerAvatar} 
										alt={peerName} 
										className="avatar-image"
									/>
									<span className={`status-dot ${isOnline ? "online" : "offline"}`} />
								</div>

								<div className="identity-meta">
									<h3 className="peer-name-text">{peerName}</h3>
									<p className="status-meta-row">
										<span className={`pulse-dot ${isOnline ? "online" : "offline"}`} />
										<span>{isOnline ? "Active Now" : "Offline"}</span>
									</p>
								</div>
							</div>

							<div className="header-right-panel">
								{/* Audio Call Button */}
								<button
									onClick={() => alert(`Initiating voice connection sequence to ${peerName}...`)}
									className="call-action-btn"
									title="Voice Call"
								>
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
										<path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.6221 2.25 12c0 5.385 4.365 9.75 9.75 9.75 1.157 0 2.271-.2 3.305-.566l1.204 1.204a.75.75 0 0 0 1.06-1.06l-1.204-1.204c.366-1.034.566-2.148.566-3.305l0-5.3779m-15.75-5.3779c0-1.157.2-2.271.566-3.305l1.204 1.204A9.716 9.716 0 0 0 12 2.25c1.157 0 2.271.2 3.305.566l1.204-1.204a.75.75 0 0 1 1.06 1.06l-1.204 1.204c.366 1.034.566 2.148.566 3.305" />
										<path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75v-4.5a1.5 1.5 0 0 0-1.5-1.5h-4.5m6 6h4.5a1.5 1.5 0 0 0 1.5-1.5v-4.5M14.25 9.75 19.5 4.5M9.75 14.25H5.25A1.5 1.5 0 0 0 3 15.75v4.5m6-6v4.5a1.5 1.5 0 0 1-1.5 1.5h-4.5M9.75 14.25 4.5 19.5" />
									</svg>
								</button>

								{/* Video Call Button */}
								<button
									onClick={() => alert(`Initiating video link to ${peerName}...`)}
									className="call-action-btn"
									title="Video Call"
								>
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
										<path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
									</svg>
								</button>
							</div>
						</div>

						{/* Base Interacting Panel */}
						<div className="stream-viewport-box">
							<Window>
								<MessageList />
								<MessageComposer placeholder={`Message ${peerName}...`} />
							</Window>
						</div>

					</Channel>
				</Chat>
			</div>
		</div>
	);
}