const express = require("express");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.json());
const path = require("path");
const USERS_FILE = path.join(__dirname, "users.json");

function readUsers() {
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, "[]", "utf8");
  }
  const data = fs.readFileSync(USERS_FILE, "utf8");
  return data.trim() ? JSON.parse(data) : [];
}
function writeUsers(users) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

// 1. POST /user - Add new user (unique email check)
app.post("/user", (req, res) => {
  const { name, age, email } = req.body;
  const users = readUsers();

  const emailExists = users.some(
 (u) => String(u.email).toLowerCase() === String(email).toLowerCase()
  );

  if (emailExists) {
 return res.status(409).json({ message: "Email already exists." });
  }

  const nextId =
 users.length > 0 ? Math.max(...users.map((u) => Number(u.id) || 0)) + 1 : 1;

  users.push({
  id: nextId,
 name,
 age,
 email,
  });

  writeUsers(users);
  return res.status(201).json({ message: "User added successfully." });
});

// 2. PATCH /user/:id - Update user's name, age, or email by ID
app.patch("/user/:id", (req, res) => {
  const id = Number(req.params.id);
  const { name, age, email } = req.body;
  const users = readUsers();

  const userIndex = users.findIndex((u) => Number(u.id) === id);
  if (userIndex === -1) {
    return res.status(404).json({ message: "User ID not found." });
  }

  const updatedFields = [];
  if (name !== undefined) {
    users[userIndex].name = name;
    updatedFields.push("name");
  }
  if (age !== undefined) {
    users[userIndex].age = age;
    updatedFields.push("age");
  }
  if (email !== undefined) {
    users[userIndex].email = email;
    updatedFields.push("email");
  }

  writeUsers(users);

  const fieldText = updatedFields.length === 1 ? `${updatedFields[0]} ` : "";
  return res
    .status(200)
    .json({ message: `User ${fieldText} updated successfully.` });
});

// 3. DELETE /user(/:id) - Delete user by ID from params or request body
app.delete(["/user", "/user/:id"], (req, res) => {
  const rawId = req.params.id !== undefined ? req.params.id : req.body?.id;
  const id = Number(rawId);
  const users = readUsers();

  const userIndex = users.findIndex((u) => Number(u.id) === id);
  if (userIndex === -1) {
    return res.status(404).json({ message: "User ID not found." });
  }

  users.splice(userIndex, 1);
  writeUsers(users);

  return res.status(200).json({ message: "User deleted successfully." });
});

// 4. GET /user/getByName?name=... - Get user by name (query parameter)
app.get("/user/getByName", (req, res) => {
  const { name } = req.query;
  const users = readUsers();

  if (!name) {
    return res.status(404).json({ message: "User name not found." });
  }

  const user = users.find(
    (u) => String(u.name).toLowerCase() === String(name).toLowerCase()
  );

  if (!user) {
    return res.status(404).json({ message: "User name not found." });
  }

  return res.status(200).json(user);
});

// 5. GET /user - Get all users from JSON file
app.get("/user", (req, res) => {
  const users = readUsers();
  return res.status(200).json(users);
});

// 6. GET /user/filter?minAge=... - Filter users by minimum age
app.get("/user/filter", (req, res) => {
  const minAge = Number(req.query.minAge);
  const users = readUsers();

  if (Number.isNaN(minAge)) {
    return res.status(200).json({ message: "no user found" });
  }

  const filtered = users.filter((u) => Number(u.age) >= minAge);

  if (filtered.length === 0) {
    return res.status(200).json({ message: "no user found" });
  }

  return res.status(200).json(filtered);
});

// 7. GET /user/:id - Get user by ID
app.get("/user/:id", (req, res) => {
  const id = Number(req.params.id);
  const users = readUsers();

  const user = users.find((u) => Number(u.id) === id);
  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  return res.status(200).json(user);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


