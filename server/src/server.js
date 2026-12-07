import 'dotenv/config';
import app from './app.js';
import connectDB from './config/database.config.js';
import { reactivateExpiredAccountLocks } from './services/AccountLock.service.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        const refreshExpiredLocks = () => {
            reactivateExpiredAccountLocks().catch(error => {
                console.error('Failed to reactivate expired account locks:', error.message);
            });
        };
        refreshExpiredLocks();
        const accountLockTimer = setInterval(refreshExpiredLocks, 60 * 1000);
        accountLockTimer.unref();

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
