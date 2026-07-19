import React, { useRef, useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/login.style.css";
import useAuth from "../store/useAuth";

const Login = () => {
	const { loginAccount, isLoading } = useAuth();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");

	const [showPassword, setShowPassword] = useState(false);

	// Validation States
	const [errors, setErrors] = useState({});
	const [touched, setTouched] = useState({});
	const [globalMsg, setGlobalMsg] = useState({ text: "", type: "" }); // type: "error" or "success"

	const navigate = useNavigate();
	const msgRef = useRef(null);

	// Set page title once on mount
	useEffect(() => {
		document.title =
			"Login To Your Account - Connect With Strangers | Omega Chat App";
	}, []);

	// Live validation loop running while typing
	useEffect(() => {
		let newErrors = {};
		// 1. Email Validation
		const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
		if (!email.trim()) {
			newErrors.email = "Email is required";
		} else if (!emailRegex.test(email)) {
			newErrors.email = "Invalid email address";
		}
		// 2. Password Validation
		if (!password) {
			newErrors.password = "Password is required";
		} else if (password.length < 8) {
			newErrors.password = "Minimum 8 characters required";
		}

		setErrors(newErrors);
	}, [email, password]);

	// Track field touch events so borders don't show red on empty forms initially
	const handleBlur = field => {
		setTouched(prev => ({ ...prev, [field]: true }));
	};

	// Helper function to return input class names based on state
	const getInputClass = (fieldName, value) => {
		if (!touched[fieldName]) return "input-group";
		return errors[fieldName]
			? "input-group error"
			: value
				? "input-group success"
				: "input-group";
	};

	const triggerGlobalAlert = (msg, type) => {
		setGlobalMsg({ text: msg, type });
		window.scrollTo({ top: 0, behavior: "smooth" });

		setTimeout(() => {
			setGlobalMsg({ text: "", type: "" });
		}, 4000);
	};

	const handleSignup = async e => {
		e.preventDefault();

		// Mark all fields as touched to display errors if user attempts a blank submission
		setTouched({
			name: true,
			email: true,
			password: true,
			confirmPassword: true
		});

		if (Object.keys(errors).length > 0) {
			triggerGlobalAlert(
				"Please fix the validation errors below.",
				"error"
			);
			return;
		}
		await loginAccount(
			{
				email,
				password
			},
			triggerGlobalAlert,
			navigate
		);
	};

	return (
		<div className="full-page">
			<div className="login-container">
				<header className="brand-header">
					<h1>Omega Chat</h1>
					<p>Connect with Strangers</p>
				</header>

				<form onSubmit={handleSignup} id="loginForm">
					{/* Top Banner Alert System */}
					{globalMsg.text && (
						<div
							ref={msgRef}
							className={`${globalMsg.type}-msg`}
							style={{ marginBottom: "23px" }}
						>
							{globalMsg.text}
						</div>
					)}
					{/* Email Address Input */}
					<div className={getInputClass("email", email)}>
						<input
							type="email"
							id="email"
							placeholder=" "
							autoComplete="off"
							onBlur={() => handleBlur("email")}
							onChange={e => setEmail(e.target.value)}
							value={email}
						/>
						<label htmlFor="email">Enter Email Address</label>
						{touched.email && (
							<span className="live-feedback">
								{errors.email
									? `❌ ${errors.email}`
									: "✅ Email format is valid"}
							</span>
						)}
					</div>

					{/* Password Input */}
					<div className={getInputClass("password", password)}>
						<input
							type={showPassword ? "text" : "password"}
							id="password"
							placeholder=" "
							onBlur={() => handleBlur("password")}
							onChange={e => setPassword(e.target.value)}
							value={password}
						/>
						<label htmlFor="password">Enter Password</label>
						<button
							type="button"
							className="toggle-password-btn"
							onClick={() => setShowPassword(!showPassword)}
							style={{
								position: "absolute",
								right: "10px",
								top: "12px",
								background: "none",
								border: "none",
								color: "#666",
								cursor: "pointer"
							}}
						>
							{showPassword ? "🕵️" : "👁️"}
						</button>
						{touched.password && (
							<span className="live-feedback">
								{errors.password
									? `❌ ${errors.password}`
									: "✅ Strong password criteria met"}
							</span>
						)}
					</div>
					{/* Submit Action */}
					<button
						type="submit"
						className="submit-btn"
						id="submitBtn"
						disabled={isLoading}
					>
						<span className="btn-text">
							{isLoading ? "Processing..." : "Create Account"}
						</span>
						{isLoading && <div className="spinner"></div>}
					</button>
				</form>

				<div className="extra-actions">
					<NavLink to="/signup">Don't Have Account?</NavLink>
					<NavLink to="/forget-password">Forget Password?</NavLink>
				</div>
			</div>
		</div>
	);
};

export default Login;
