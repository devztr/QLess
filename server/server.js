require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173"
    }
});

app.set("io", io);

io.use((socket, next) => {
    try {
        const token = socket.handshake.auth.token;

        socket.user = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        next();

    } catch (error) {
        next(new Error("Unauthorized"));
    }
});

io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("Socket disconnected:", socket.id);
    });
});
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("QLess API is running");
});
const authRoutes = require("./routes/auth");

const doctorRoutes = require("./routes/doctor");
const appointmentRoutes = require("./routes/appointment");
const queueRoutes = require("./routes/queue");

app.use("/api/queue", queueRoutes);

app.use("/api/appointments", appointmentRoutes);
app.use("/api/doctors", doctorRoutes);

app.use("/api/auth", authRoutes);
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");

        server.listen(process.env.PORT, () => {
            console.log("Server running on port " + process.env.PORT);
        });
    })
    .catch(console.error);