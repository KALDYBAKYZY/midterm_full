const { readJSON, writeJSON } = require("../utils/file");

module.exports = (req, res) => {

  if (req.method === "POST" && req.url === "/purchase") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const { userId, productId, quantity } = JSON.parse(body);

      if (!userId || !productId || !quantity) {
        res.end(JSON.stringify({ error: "userId, productId, quantity required" }));
        return;
      }

      const users = readJSON("./database/users.json");
      const products = readJSON("./database/products.json");
      const purchases = readJSON("./database/purchases.json");

      const user = users.find(u => u.id == userId);
      const productIndex = products.findIndex(p => p.id == productId);

      if (!user || productIndex > 0) {
        res.end(JSON.stringify({ error: "User or Product not found" }));
        return;
      }

      const product = products[productIndex];

      if (product.quantity < quantity) {
        res.end(JSON.stringify({ error: "Not enough quantity available" }));
        return;
      } 
      products[productIndex].quantity -= quantity;

      const newPurchase = {
        id: Date.now(),
        userId,
        username: user.username,
        productId,
        productName: product.name,
        price: product.price,
        quantity,
        purchaseDate: new Date()
      };

      purchases.push(newPurchase);

      writeJSON("./database/products.json", products);
      writeJSON("./database/purchases.json", purchases);

      res.end(JSON.stringify({ message: "Purchase successful", purchase: newPurchase }));
    });
  }

  else if (req.method === "GET" && req.url.startsWith("/purchase/")) {
    const userId = req.url.split("/")[2];

    if (!userId) {
      res.end(JSON.stringify({ error: "userId required" }));
      return;
    }

    const purchases = readJSON("./database/purchases.json");

    const userPurchases = purchases
      .filter(p => p.userId == userId)
      .map(p => ({
        productName: p.productName,
        price: p.price,
        quantity: p.quantity,
        purchaseDate: p.purchaseDate
      }));

    res.end(JSON.stringify({ purchases: userPurchases }));
  }

};