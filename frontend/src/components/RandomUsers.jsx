import React from "react";
import {NavLink} from "react-router-dom"

const RandomUsers = () => {
	return (
		<div className="layout-container">
			<main className="feed-column" id="socialFeed">
				<article className="feed-card">
					<div className="feed-header">
						<div className="user-meta-block">
							<div className="avatar-frame">
								<div className="avatar-img">JD</div>
								<div className="pulse-badge"></div>
							</div>
							<div className="info-holder">
								<h3 className="username-text">John Doe</h3>
								<div className="status-row">
									<span className="status-indicator">
										Active Now
									</span>
									<span className="chat-state">
										Status:{" "}
										<span className="state-busy">
											Talking with someone
										</span>
									</span>
								</div>
							</div>
						</div>
						<div className="feed-action-block">
							<NavLink
								to="/chats/6a5e081a75b3166778361843"
								className="connect-btn"
							>
								View Profile
							</NavLink>
						</div>
					</div>
				</article>
				<article className="feed-card">
					<div className="feed-header">
						<div className="user-meta-block">
							<div className="avatar-frame">
								<div className="avatar-img">JD</div>
								<div className="pulse-badge"></div>
							</div>
							<div className="info-holder">
								<h3 className="username-text">John Doe</h3>
								<div className="status-row">
									<span className="status-indicator">
										Active Now
									</span>
									<span className="chat-state">
										Status:{" "}
										<span className="state-busy">
											Talking with someone
										</span>
									</span>
								</div>
							</div>
						</div>
						<div className="feed-action-block">
							<button className="connect-btn">
								View Profile
							</button>
						</div>
					</div>
				</article>
				<article className="feed-card">
					<div className="feed-header">
						<div className="user-meta-block">
							<div className="avatar-frame">
								<div className="avatar-img">JD</div>
								<div className="pulse-badge"></div>
							</div>
							<div className="info-holder">
								<h3 className="username-text">John Doe</h3>
								<div className="status-row">
									<span className="status-indicator">
										Active Now
									</span>
									<span className="chat-state">
										Status:{" "}
										<span className="state-busy">
											Talking with someone
										</span>
									</span>
								</div>
							</div>
						</div>
						<div className="feed-action-block">
							<button className="connect-btn">
								View Profile
							</button>
						</div>
					</div>
				</article>
			</main>
		</div>
	);
};

export default RandomUsers;
