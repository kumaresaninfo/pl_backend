import express from 'express';
import crypto from 'crypto';
import { findUserByUsername, addUser, getUsers, saveUsers } from '../utils/storage.js';

const router = express.Router();

// Hash pattern for secure storage
const hashPattern = (pattern) => {
    return crypto.createHash('sha256').update(pattern).digest('hex');
};

// Register endpoint
router.post('/register', (req, res) => {
    try {
        const { name, email, username, pattern } = req.body;

        // Validation
        if (!name || !email || !username || !pattern) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if username already exists
        const existingUser = findUserByUsername(username);
        if (existingUser) {
            return res.status(409).json({ message: 'Username already exists' });
        }

        // Hash the pattern
        const patternHash = hashPattern(pattern);

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            username,
            patternHash,
            createdAt: new Date().toISOString()
        };

        addUser(newUser);

        // Return user without pattern hash
        const { patternHash: _, ...userWithoutHash } = newUser;
        res.status(201).json({
            message: 'Registration successful',
            user: userWithoutHash
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Login endpoint
router.post('/signin', (req, res) => {
    try {
        const { username, pattern } = req.body;

        // Validation
        if (!username || !pattern) {
            return res.status(400).json({ message: 'Username and pattern are required' });
        }

        // Find user
        const user = findUserByUsername(username);
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Verify pattern
        const patternHash = hashPattern(pattern);
        if (patternHash !== user.patternHash) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Return user without pattern hash
        const { patternHash: _, ...userWithoutHash } = user;
        res.status(200).json({
            message: 'Authentication successful',
            user: userWithoutHash
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Verify user for pattern reset
router.post('/verify-user', (req, res) => {
    try {
        const { username, email } = req.body;

        // Validation
        if (!username || !email) {
            return res.status(400).json({ message: 'Username and email are required' });
        }

        // Find user
        const user = findUserByUsername(username);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify email matches
        if (user.email !== email) {
            return res.status(401).json({ message: 'Email does not match our records' });
        }

        res.status(200).json({
            message: 'User verified successfully',
            verified: true
        });

    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Reset pattern
router.post('/reset-pattern', (req, res) => {
    try {
        const { username, email, newPattern } = req.body;

        // Validation
        if (!username || !email || !newPattern) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Find user
        const user = findUserByUsername(username);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify email matches
        if (user.email !== email) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Hash the new pattern
        const newPatternHash = hashPattern(newPattern);

        // Update user's pattern
        const users = getUsers();
        const userIndex = users.findIndex(u => u.username === username);

        if (userIndex !== -1) {
            users[userIndex].patternHash = newPatternHash;
            users[userIndex].updatedAt = new Date().toISOString();
            saveUsers(users);
        }

        res.status(200).json({
            message: 'Pattern reset successful'
        });

    } catch (error) {
        console.error('Pattern reset error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

export default router;
