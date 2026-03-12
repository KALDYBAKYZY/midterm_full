const http = require("http");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products"); 
const { readJSON, writeJSON } = require("./utils/file");
const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  const url = req.url.split("?")[0];
  res.setHeader("Content-Type", "application/json");

  if (req.method === "GET" && url.startsWith("/purchases/")) {
    const userId = url.split("/")[2];
    const purchases = readJSON("./database/purchases.json");
    const userPurchases = purchases.filter(p => p.userId == userId);
    res.writeHead(200);
    res.end(JSON.stringify(userPurchases));
    return;
  }

  if (req.method === "POST" && url === "/purchase") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
        const { productId, userId, quantity, price, productName } = JSON.parse(body);
        const purchases = readJSON("./database/purchases.json");
        const products = readJSON("./database/products.json");
        const product = products.find(p => p.id == productId);

        if (!product) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: "Product not found" }));
        return;
        }

        if (quantity > product.quantity) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "Not enough quantity available" }));
        return;
        }

        product.quantity -= quantity;
        writeJSON("./database/products.json", products);

        const newPurchase = {
        id: Date.now(),
        productId,
        userId,
        productName,
        quantity,
        price,
        totalPrice: price * quantity,
        purchaseDate: new Date()
        };
        purchases.push(newPurchase);
        writeJSON("./database/purchases.json", purchases);

        res.writeHead(200);
        res.end(JSON.stringify(newPurchase));
    });
    return;
    }
    if (req.method === "DELETE" && url.startsWith("/purchase/")) {
    const purchaseId = url.split("/")[2];

    let purchases = readJSON("./database/purchases.json");

    purchases = purchases.filter(p => p.id != purchaseId);

    writeJSON("./database/purchases.json", purchases);

    res.writeHead(200);
    res.end(JSON.stringify({ message: "Purchase deleted" }));
    return;
    }

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.url.startsWith("/auth")) {
        authRoutes(req, res);
    } else if (req.url.startsWith("/products")) {  
        productRoutes(req, res);
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: "Route not found" }));
    }
});

const PORT = 8080;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));