import React, { useEffect } from "react";
import {
	BrowserRouter as Router,
	Routes,
	Route,
	Navigate
} from "react-router-dom";
import useAuth from "./store/useAuth";
import Layout from "./layouts/Layout";
import VideoCall from "./layouts/VideoCall";
import VideoCallFeed from "./pages/VideoCallFeed";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import RandomUsers from "./components/RandomUsers";
import ChatBox from "./pages/ChatBox";

const App = () => {
	const { checkAuth, isLoading } = useAuth();
	const mockLoggedUser = {
		id: "gobindo_bhor",
		name: "Gobindo Bhor"
	};

	useEffect(() => {
		checkAuth();
	}, []);
	return (
		<Router>
			<Routes>
				<Route path="/" element={<Layout />} />
				<Route path="/live-video-calls" element={<VideoCall />} />
				<Route path="/video-calls" element={<VideoCallFeed />} />
				<Route
					path="/chats/:userId"
					element={<ChatBox currentUser={mockLoggedUser} />}
				/>
				<Route path="/login" element={<Login />} />
				<Route path="/signup" element={<Signup />} />
			</Routes>
		</Router>
	);
};

export default App;
