import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const Header = () => {
	return (
		<nav className="navbar">
			<div className="nav-brand">Omega</div>
			<div className="links">
			<li>M</li>
			<li>P</li>
			<li>L</li>
			</div>
		</nav>
	);
};

export default Header;
