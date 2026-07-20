import { create } from "zustand";
import axiosConfig from "../libs/axiosConfig";
import ueSocket from "./ueSocket"

const useAuth = create((set, get) => ({
	user: JSON.parse(localStorage.getItem("omega-chat")) || null,
	isAuthenticated: JSON.parse(localStorage.getItem("omega-chat"))
		? true
		: false,
	isLoading: false,

	checkAuth: async () => {
		const { isAuthenticated,user } = get();
		if (isAuthenticated) {
		    ueSocket.getState().connectSocket(user?._id,user.name)
		    return;
		};

		try {
			set({ isLoading: true });
			const response = await axiosConfig.post("/api/auth/is-auth");
			if (response?.data?.success) {
				set({ isAuthenticated: true, user: response?.data?.user });
			}
		} catch (error) {
			console.log(error);
		} finally {
			set({ isLoading: false });
		}
	},

	loginAccount: async (data, showMessage, navigate) => {
		try {
		    const {user} = get()
			set({ isLoading: true });
			const res = await axiosConfig.post("/api/auth/login", data);
			if (!res?.data.success) {
				showMessage(res?.data?.message, "error");
				return;
			}
			localStorage.setItem("omega-chat", JSON.stringify(res?.data?.user));
			localStorage.setItem("omega-stream-token", res?.data?.streamToken);
			localStorage.setItem("omega-app-token", res?.data?.appToken);
			showMessage(res?.data?.message, "success");
			setTimeout(() => {
				set({ user: res?.data?.user, isAuthenticated: true });
				// ueSocket.getState().connectSocket(user?._id,user.name)
				navigate("/");
			}, 2200);
		} catch (error) {
			showMessage(error?.response?.data?.message, "error");
		} finally {
			set({ isLoading: false });
		}
	},
	createAccount: async (data, showMessage, navigate) => {
		try {
		    const {user} = get()
			set({ isLoading: true });
			const res = await axiosConfig.post("/api/auth/signup", data);
			if (!res?.data.success) {
				showMessage(res?.data?.message, "error");
				return;
			}
			localStorage.setItem("omega-chat", JSON.stringify(res?.data?.user));
			showMessage(res?.data?.message, "success");
			setTimeout(() => {
				set({ user: res?.data?.user, isAuthenticated: true });
				ueSocket.getState().connectSocket(user?._id,user.name)
				navigate("/");
			}, 2200);
		} catch (error) {
			showMessage(
				error?.response?.data?.message || "Network Error!",
				"error"
			);
		} finally {
			set({ isLoading: false });
		}
	},
	logoutUser: async navigate => {
		try {
			const res = await axiosConfig.post("/api/auth/logout");
			if (res?.data?.success) {
				localStorage.removeItem("omega-chat");
				set({ user: null, isAuthenticated: false });
				navigate("/login", { replace: true });
				return;
			}
		} catch (error) {
			console.log(error);
		}
	}
}));

export default useAuth;
