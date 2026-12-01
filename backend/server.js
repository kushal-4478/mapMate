import dotenv from "dotenv";
import app from "./app.js";
import { connectDB } from "./database/mongoDB.js";

// Load environment variables
dotenv.config({ path: "./config/config.env" });

// Constants
const PORT = process.env.PORT || 10000;

const startServer = async () => {
    try {
        // Connect to MongoDB first
        await connectDB();
        
        // Then start the Express server
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();
