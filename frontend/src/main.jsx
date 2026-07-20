import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
//import "stream-chat-react/dist/css/v1/index.css";
import 'stream-chat-react/dist/css/index.css';
 import "./styles/app.layout.css";
// import "stream-chat-react/dist/css/index.css";

import App from "./App.jsx";

createRoot(document.getElementById("root")).render(<App />);
