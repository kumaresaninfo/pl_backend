import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, '../data/users.json');

// Ensure data directory exists
const ensureDataDir = () => {
    const dataDir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [] }, null, 2));
    }
};

// Read all users
export const getUsers = () => {
    ensureDataDir();
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data).users;
};

// Save users
export const saveUsers = (users) => {
    ensureDataDir();
    fs.writeFileSync(DATA_FILE, JSON.stringify({ users }, null, 2));
};

// Find user by username
export const findUserByUsername = (username) => {
    const users = getUsers();
    return users.find(user => user.username === username);
};

// Add new user
export const addUser = (userData) => {
    const users = getUsers();
    users.push(userData);
    saveUsers(users);
    return userData;
};
