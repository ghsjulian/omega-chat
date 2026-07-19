
```bash
omega-backend/
├── .env                  # Port, MongoDB URI, JWT Secrets (Keep out of GitHub)
├── .gitignore            # Tells Git to ignore node_modules and .env
├── package.json          # Node dependencies, scripts, and project info
├── server.js             # Main entry point (Starts Express & Socket.io)
│
└── src/
    ├── config/           # Third-party configurations & initializers
    │   ├── db.js         # MongoDB database connection logic
    │   └── socket.js     # Socket.io server configuration & handshakes
    │
    ├── controllers/      # Route logic handlers (Interacts with Models)
    │   ├── authController.js   # User registration and login
    │   ├── chatController.js   # Fetching threads and message archives
    │   └── callController.js   # Audio/Video session authorization tokens
    │
    ├── models/           # Mongoose Database Schemas
    │   ├── User.js       # User accounts (Pass hashes, status, avatars)
    │   ├── Message.js    # Message schema (Sender, content, timestamps)
    │   └── Thread.js     # Grouping users together into chat rooms
    │
    ├── routes/           # REST API Route Definitions
    │   ├── authRoutes.js # POST /api/auth/register, /api/auth/login
    │   ├── chatRoutes.js # GET /api/chats/messages, POST /api/chats
    │   └── callRoutes.js # POST /api/calls/initiate
    │
    ├── middlewares/      # Interceptor checkpoints
    │   ├── authMiddleware.js  # Validates JWT tokens on secure requests
    │   └── errorMiddleware.js # Formats all server errors into clean JSON
    │
    ├── sockets/          # Real-time Web Socket Events
    │   ├── chatSocket.js # Direct message relaying ("send_msg", "receive_msg")
    │   └── callSocket.js # WebRTC calling signals ("call_user", "call_accepted")
    │
    └── utils/            # Shared helper functions
        ├── generateToken.js   # Generates JSON Web Tokens (JWT)
        └── logger.js          # Stylized terminal console logging outputs
        
```