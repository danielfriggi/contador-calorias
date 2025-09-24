const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const usersFile = path.join(__dirname, '../../data/users.json');
const JWT_SECRET = 'segredo_supersecreto'; 

function readUsers() {
  if (!fs.existsSync(usersFile)) return [];
  return JSON.parse(fs.readFileSync(usersFile));
}

function writeUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

async function registerUser(username, password) {
  const users = readUsers();
  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    throw new Error('Usuário já existe');
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: Date.now(),
    username,
    password: hashedPassword
  };
  users.push(newUser);
  writeUsers(users);
  return { id: newUser.id, username: newUser.username };
}

async function loginUser(username, password) {
  const users = readUsers();
  const user = users.find(u => u.username === username);
  if (!user) {
    throw new Error('Usuário não encontrado');
  }
  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    throw new Error('Senha incorreta');
  }
  // Cria o token JWT com id e username do usuário
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });
  return token;
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

module.exports = {
  registerUser,
  loginUser,
  verifyToken
};
