const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Database connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mobile_app',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Validation functions
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    // Minimum 8 characters, at least one uppercase, one lowercase, one number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
}

function validateName(name) {
    return name.trim().length >= 2 && name.trim().length <= 100;
}

function validatePhone(phone) {
    if (!phone) return true; // Optional field
    const phoneRegex = /^[\d\s\+\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
}

// Profile Update Endpoint
app.post('/api/profile', async (req, res) => {
    try {
        const { name, email, phone } = req.body;

        // Validation
        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: 'Name and email are required'
            });
        }

        if (!validateName(name)) {
            return res.status(400).json({
                success: false,
                message: 'Name must be between 2 and 100 characters'
            });
        }

        if (!validateEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        if (phone && !validatePhone(phone)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid phone number'
            });
        }

        const connection = await pool.getConnection();
        try {
            // Check if email already exists (for another user)
            const [existingUsers] = await connection.query(
                'SELECT id FROM users WHERE email = ? LIMIT 1',
                [email.toLowerCase()]
            );

            if (existingUsers.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'Email already registered'
                });
            }

            // Insert or update user profile
            const result = await connection.query(
                'INSERT INTO users (name, email, phone, updated_at) VALUES (?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE name=?, email=?, phone=?, updated_at=NOW()',
                [name.trim(), email.toLowerCase(), phone ? phone.trim() : null, name.trim(), email.toLowerCase(), phone ? phone.trim() : null]
            );

            res.status(200).json({
                success: true,
                message: 'Profile updated successfully',
                data: {
                    id: result[0].insertId,
                    name: name.trim(),
                    email: email.toLowerCase(),
                    phone: phone ? phone.trim() : null
                }
            });

        } finally {
            connection.release();
        }

    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Password Reset Endpoint
app.post('/api/reset', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        if (!validateEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        if (!validatePassword(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters with uppercase, lowercase, and numbers'
            });
        }

        const connection = await pool.getConnection();
        try {
            // Check if user exists
            const [users] = await connection.query(
                'SELECT id FROM users WHERE email = ? LIMIT 1',
                [email.toLowerCase()]
            );

            if (users.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Update password
            await connection.query(
                'UPDATE users SET password = ?, updated_at = NOW() WHERE email = ?',
                [hashedPassword, email.toLowerCase()]
            );

            res.status(200).json({
                success: true,
                message: 'Password reset successfully'
            });

        } finally {
            connection.release();
        }

    } catch (error) {
        console.error('Password reset error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Get User Profile Endpoint
app.get('/api/profile/:email', async (req, res) => {
    try {
        const { email } = req.params;

        if (!validateEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        const connection = await pool.getConnection();
        try {
            const [users] = await connection.query(
                'SELECT id, name, email, phone, created_at, updated_at FROM users WHERE email = ? LIMIT 1',
                [email.toLowerCase()]
            );

            if (users.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            res.status(200).json({
                success: true,
                data: users[0]
            });

        } finally {
            connection.release();
        }

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Health Check Endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`✓ Server running on port ${PORT}`);
    console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    pool.end(() => {
        console.log('Database connection closed');
        process.exit(0);
    });
});

module.exports = app;
