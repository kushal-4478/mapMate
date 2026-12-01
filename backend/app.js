import express from "express";
import paymentRoutes from "./routes/paymentRoutes.js";
import userRoute from "./routes/userRoute.js";
import locationRoutes from "./routes/locationRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import passport from "./config/passportConfig.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import session from "express-session";

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_ORIGIN
    : "http://localhost:3000",
  credentials: true
}));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || "your-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  }
}));
app.use(passport.initialize());
app.use(passport.session());

// Routes are kept under /api so Vercel can route them to this internal service.
app.use("/api/users", userRoute);
app.use("/api/payment", paymentRoutes);
app.use('/api/location', locationRoutes);
app.use(authRoutes);

app.get('/', (req, res) => {
  res.send('MeetPoint Pro API is running');
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
});

export default app;
