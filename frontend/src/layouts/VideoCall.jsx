import React, { useEffect, useRef, useState } from "react";
import useSocket from "../store/ueSocket";

export default function VideoCall() {
	const { callState, endCall } = useSocket();
	const [localStream, setLocalStream] = useState(null);
	
	const localVideoRef = useRef(null);
	const remoteVideoRef = useRef(null);
	const pcRef = useRef(null);

	// Free public Google STUN server to check network pathways
	const rtcConfig = {
		iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
	};

	useEffect(() => {
		// STEP 1: Capture camera and microphone media hardware
		navigator.mediaDevices
			.getUserMedia({ video: true, audio: true })
			.then((stream) => {
				setLocalStream(stream);
				if (localVideoRef.current) localVideoRef.current.srcObject = stream;

				// Create native browser RTCPeerConnection instance
				const pc = new RTCPeerConnection(rtcConfig);
				pcRef.current = pc;

				// Inject video/audio tracks directly into connection pipeline
				stream.getTracks().forEach(track => pc.addTrack(track, stream));

				// Triggered when the remote video track arrives from the other person
				pc.ontrack = (event) => {
					console.log("📥 Remote stream track intercepted successfully.");
					if (remoteVideoRef.current) {
						remoteVideoRef.current.srcObject = event.streams[0];
					}
				};

				// Triggered when a local network route candidate is found
				pc.onicecandidate = (event) => {
					if (event.candidate) {
						console.log("⚙️ LOGGED ICE CANDIDATE DATA:");
						console.log(JSON.stringify(event.candidate));
						
						/* -------------------------------------------------------------
						   🔌 [ADD SOCKET HERE]: Send ICE Candidate to target user
						   
						   socket.emit("sendIceCandidate", {
						       toId: callState.callerId,
						       candidate: event.candidate
						   });
						   ------------------------------------------------------------- */
					}
				};

				// STEP 2: Handle connection flow based on Caller vs Receiver states
				if (callState.isOutgoing) {
					console.log("🔄 Initiating WebRTC Handshake: Creating Offer...");
					
					pc.createOffer()
						.then(offer => pc.setLocalDescription(offer))
						.then(() => {
							console.log("⚙️ LOGGED LOCAL OFFER SDP DATA:");
							console.log(JSON.stringify(pc.localDescription));

							/* -------------------------------------------------------------
							   🔌 [ADD SOCKET HERE]: Send local Offer to target user
							   
							   socket.emit("initiateCall", {
							       targetUserId: callState.callerId,
							       callType: "video",
							       signalData: pc.localDescription
							   });
							   ------------------------------------------------------------- */
						});
				} else if (callState.isIncoming && callState.roomSignalData) {
					console.log("🔄 Answering WebRTC Handshake: Processing received Offer...");
					
					pc.setRemoteDescription(new RTCSessionDescription(callState.roomSignalData))
						.then(() => pc.createAnswer())
						.then(answer => pc.setLocalDescription(answer))
						.then(() => {
							console.log("⚙️ LOGGED LOCAL ANSWER SDP DATA:");
							console.log(JSON.stringify(pc.localDescription));

							/* -------------------------------------------------------------
							   🔌 [ADD SOCKET HERE]: Send local Answer back to caller
							   
							   socket.emit("acceptCall", {
							       toId: callState.callerId,
							       signalData: pc.localDescription
							   });
							   ------------------------------------------------------------- */
						});
				}
			})
			.catch(err => console.error("Hardware access error:", err));

		/* -----------------------------------------------------------------
		   🔌 [ADD SOCKET LISTENERS HERE]:
		   
		   When you are ready to link sockets back in, place your listeners 
		   inside this block to handle dynamic inputs from the server:

		   // 1. Listen for Answer from caller
		   socket.on("callAccepted", ({ signalData }) => {
		       if (pcRef.current) {
		           pcRef.current.setRemoteDescription(new RTCSessionDescription(signalData));
		       }
		   });

		   // 2. Listen for Incoming ICE Candidates
		   socket.on("receiveIceCandidate", ({ candidate }) => {
		       if (pcRef.current) {
		           pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
		       }
		   });

		   // 3. Listen for line hangup drops
		   socket.on("callEnded", () => {
		       closeCall();
		   });
		   ----------------------------------------------------------------- */

		return () => closeCall();
	}, [callState]);

	const closeCall = () => {
		console.log("🛑 Closing media connection and stopping hardware tracks.");
		if (pcRef.current) pcRef.current.close();
		if (localStream) localStream.getTracks().forEach(track => track.stop());
		endCall();
	};

	return (
		<div style={styles.container}>
			<div style={styles.videoContainer}>
				{/* Remote Caller Target Window */}
				<video ref={remoteVideoRef} autoPlay playsInline style={styles.remoteVideo} />
				
				{/* Local Preview Self Window */}
				<video ref={localVideoRef} autoPlay muted playsInline style={styles.localVideo} />
			</div>
			
			<button onClick={closeCall} style={styles.btn}>🛑 Hang Up</button>
		</div>
	);
}

const styles = {
	container: { position: "fixed", top: 0, bottom: 0, left: 0, right: 0, backgroundColor: "#0b0f19", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 100, fontFamily: "monospace" },
	videoContainer: { position: "relative", width: "85%", height: "75%", backgroundColor: "#020617", borderRadius: "12px", border: "1px solid #1e293b", overflow: "hidden" },
	remoteVideo: { width: "100%", height: "100%", objectFit: "cover" },
	localVideo: { position: "absolute", bottom: "16px", right: "16px", width: "160px", height: "100px", objectFit: "cover", borderRadius: "8px", border: "2px solid #38bdf8", boxShadow: "0 4px 12px rgba(0,0,0,0.5)" },
	btn: { marginTop: "24px", padding: "12px 36px", fontSize: "16px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "30px", cursor: "pointer", fontWeight: "bold", boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)" }
};
