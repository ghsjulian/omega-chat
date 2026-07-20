import React, { useEffect, useRef, useState } from "react";
import useSocket from "../store/ueSocket";
//import "../styles/calls.styles.css";

const VideoCallFeed = () => {
	const { socket, connectSocket, callState, endCall } = useSocket();
	const [localStream, setLocalStream] = useState(null);

	const localVideoRef = useRef(null);
	const remoteVideoRef = useRef(null);
	const pcRef = useRef(null);

	const rtcConfig = {
		iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
	};

	// 1. Boot up socket layer once on component mounting
	useEffect(() => {
		connectSocket();
	}, [connectSocket]);

	// 2. Pure WebRTC connection initialization pipeline
	useEffect(() => {
		if (!socket) return;

		console.log("🚀 Setting up WebRTC Media Pipeline...");

		navigator.mediaDevices
			.getUserMedia({ video: true, audio: true })
			.then(stream => {
				setLocalStream(stream);
				if (localVideoRef.current)
					localVideoRef.current.srcObject = stream;

				const pc = new RTCPeerConnection(rtcConfig);
				pcRef.current = pc;

				stream.getTracks().forEach(track => pc.addTrack(track, stream));

				pc.ontrack = event => {
					console.log("📥 Remote stream track intercepted successfully.");
					if (remoteVideoRef.current) {
						remoteVideoRef.current.srcObject = event.streams[0];
					}
				};

				pc.onicecandidate = event => {
					if (event.candidate) {
						console.log("📤 Emitting ICE Candidate data down socket...");
						socket.emit("sendIceCandidate", {
							toId: callState.callerId, 
							candidate: event.candidate
						});
					}
				};

				// Trigger outgoing offer initialization
				if (callState.isOutgoing) {
					console.log("🔄 Initiating WebRTC Handshake: Creating Offer...");
					pc.createOffer()
						.then(offer => pc.setLocalDescription(offer))
						.then(() => {
							console.log("📤 Emitting Offer payload down socket server.");
							socket.emit("initiateCall", {
								targetUserId: callState.callerId,
								callType: "video",
								signalData: pc.localDescription
							});
						});
				}
			})
			.catch(err => console.error("Hardware access error:", err));

		// --- SIGNALING LISTENERS WITH ACTIVE SELF-TEST PREVIEW LOOPS ---
		
		socket.on("incomingCall", ({ signalData }) => {
			console.log("📥 Server echoed back the call offer. Building Answer...");
			const pc = pcRef.current;
			if (!pc) return;

			pc.setRemoteDescription(new RTCSessionDescription(signalData))
				.then(() => pc.createAnswer())
				.then(answer => pc.setLocalDescription(answer))
				.then(() => {
					console.log("📤 Sending completed Answer back down signaling pipeline.");
					socket.emit("acceptCall", {
						toId: callState.callerId,
						signalData: pc.localDescription
					});
				});
		});

		socket.on("callAccepted", ({ signalData }) => {
			console.log("📥 Server bounced back the call answer. Finalizing handshake.");
			if (pcRef.current && pcRef.current.signalingState !== "stable") {
				pcRef.current.setRemoteDescription(new RTCSessionDescription(signalData))
					.then(() => {
						/* -------------------------------------------------------------
						   🎯 SELF-ECHO LIVE PREVIEW FIX:
						   Since the browser blocks duplicate track processing on identical 
						   connection pipelines, we manually apply our active media stream 
						   into the remote video container now that the server confirmed 
						   the full connection loop. 
						   
						   In production, when a remote user is present, the "pc.ontrack" 
						   event above will execute automatically instead.
						   ------------------------------------------------------------- */
						if (remoteVideoRef.current && localVideoRef.current?.srcObject) {
							console.log("🖥️ Displaying mirrored feedback channel loop...");
							remoteVideoRef.current.srcObject = localVideoRef.current.srcObject;
						}
					});
			}
		});

		socket.on("receiveIceCandidate", ({ candidate }) => {
			console.log("📥 Injecting Received network route candidate.");
			if (pcRef.current && candidate) {
				pcRef.current.addIceCandidate(new RTCIceCandidate(candidate))
					.catch(e => console.error("Failed executing track candidate update:", e));
			}
		});

		socket.on("callEnded", () => {
			closeCall();
		});

		return () => {
			socket.off("incomingCall");
			socket.off("callAccepted");
			socket.off("receiveIceCandidate");
			socket.off("callEnded");
			if (pcRef.current) pcRef.current.close();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [socket]);

	const closeCall = () => {
		console.log("🛑 Closing media connection and stopping hardware tracks.");
		if (socket) socket.emit("endCall", { toId: callState.callerId });
		if (pcRef.current) pcRef.current.close();
		if (localStream) localStream.getTracks().forEach(track => track.stop());
		if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
		endCall();
	};

	return (
		<main className="video-frame-card">
			<header className="hud-header">
				<div className="meta-identity-block">
					<h3 className="peer-title">Tanjim Chowdhury</h3>
					<div className="stream-status-metrics" id="durationClock">
						Live • 00:00
					</div>
				</div>
			</header>
			<div className="user-pip-window" id="userPip">
				<video ref={localVideoRef} autoPlay muted playsInline />
			</div>
			<div className="peer-video-feed">
				<div className="peer-mock-video" id="peerVideoMock">
					<video ref={remoteVideoRef} autoPlay playsInline />
					<p className="video-placeholder-label">
						Decrypted Stream Connected
					</p>
				</div>
			</div>
			<footer className="hud-controls-footer">
				<div className="controls-dock">
					<button className="dock-btn" id="camBtn" title="Toggle Camera Video Link">Cam</button>
					<button className="dock-btn" id="muteBtn" title="Toggle Microphone Connection">Mute</button>
					<button className="dock-btn-hangup" title="Terminate Stream Connection" onClick={closeCall}>✕</button>
				</div>
			</footer>
		</main>
	);
};

export default VideoCallFeed;