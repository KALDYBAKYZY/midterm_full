const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");

const usersFile = path.join(__dirname, "../database/users.json");
function readUsers() {
  try {
    const data = fs.readFileSync(usersFile, "utf-8");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

module.exports = (req, res) => {
  let body = "";
  req.on("data", chunk => (body += chunk));

  req.on("end", async () => {
    res.setHeader("Content-Type", "application/json");

    const url = req.url.split("?")[0];
    const method = req.method;
    let parsed;
    try {
      parsed = JSON.parse(body || "{}");
    } catch {
      res.writeHead(400);
      res.end(JSON.stringify({ error: "Invalid JSON" }));
      return;
    }

    const { username, password } = parsed;

    if (!username || !password) {
      res.writeHead(400);
      res.end(JSON.stringify({ error: "Username and password required" }));
      return;
    }

    const users = readUsers();
    if (url === "/auth/register" && method === "POST") {
      if (users.find(u => u.username === username)) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "User already exists" }));
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = { id: Date.now(), username, password: hashedPassword };
      users.push(user);
      writeUsers(users);

      res.writeHead(200);
      res.end(JSON.stringify({ user }));
      return;
    }

    if (url === "/auth/login" && method === "POST") {
      const user = users.find(u => u.username === username);
      if (!user) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: "Invalid credentials" }));
        return;
      }

      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: "Invalid credentials" }));
        return;
      }

      res.writeHead(200);
      res.end(JSON.stringify({ user }));
      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({ error: "Auth route not found" }));
  });
};