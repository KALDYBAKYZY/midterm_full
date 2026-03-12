const { readJSON, writeJSON } = require("../utils/file");

module.exports = (req, res) => {
  if (req.method === "GET" && req.url === "/products") {
    try {
      const products = readJSON("./database/products.json") || [];
      res.end(JSON.stringify(products));
    } catch (err) {
      res.end(JSON.stringify({ error: "Failed to read products" }));
    }
    return;
  }

  if (req.method === "POST" && req.url === "/products") {
    let body = "";
    req.on("data", chunk => (body += chunk));
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        const products = readJSON("./database/products.json") || [];

        const newProduct = {
          id: Date.now(),
          name: data.name,
          description: data.description,
          price: data.price,
          image: data.image,
          quantity: data.quantity,
          sellerId: data.sellerId,
          createdAt: new Date(),
          comments: []
        };

        products.push(newProduct);
        writeJSON("./database/products.json", products);

        res.end(JSON.stringify({ message: "Product created", product: newProduct }));
      } catch (err) {
        res.end(JSON.stringify({ error: "Invalid request body" }));
      }
    });
    return;
  }

  if (req.method === "GET" && req.url.startsWith("/products/")) {
    const id = req.url.split("/")[2];
    const products = readJSON("./database/products.json") || [];
    const product = products.find(p => p.id == id);
    if (!product) {
      res.end(JSON.stringify({ error: "Product not found" }));
      return;
    }
    res.end(JSON.stringify(product));
    return;
  }

  if (req.method === "PUT" && req.url.startsWith("/products/")) {
    const id = req.url.split("/")[2];
    let body = "";
    req.on("data", chunk => (body += chunk));
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        const products = readJSON("./database/products.json") || [];
        const index = products.findIndex(p => p.id == id);

        if (index === -1) {
          res.end(JSON.stringify({ error: "Product not found" }));
          return;
        }

        products[index] = {
          ...products[index],
          ...(data.name !== undefined && { name: data.name }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.price !== undefined && { price: data.price }),
          ...(data.image !== undefined && { image: data.image }),
          ...(data.quantity !== undefined && { quantity: data.quantity })
        };

        writeJSON("./database/products.json", products);
        res.end(JSON.stringify({ message: "Product updated", product: products[index] }));
      } catch (err) {
        res.end(JSON.stringify({ error: "Invalid request body" }));
      }
    });
    return;
  }

  if (req.method === "DELETE" && req.url.startsWith("/products/")) {
    const id = req.url.split("/")[2];
    const products = readJSON("./database/products.json") || [];
    const filteredProducts = products.filter(p => p.id != id);
    writeJSON("./database/products.json", filteredProducts);
    res.end(JSON.stringify({ message: "Product deleted" }));
    return;
  }

  if (req.method === "POST" && req.url.startsWith("/products/") && req.url.endsWith("/comment")) {
    const id = req.url.split("/")[2];
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        const products = readJSON("./database/products.json");
        const users = readJSON("./database/users.json");
        const product = products.find(p => p.id == id);

        if (!product) {
          res.end(JSON.stringify({ error: "Product not found" }));
          return;
        }

        if (!product.comments) product.comments = [];
        const username = users.find(u => u.id == data.userId)?.username || "Anonymous";
        product.comments.push({
          id: Date.now(),
          userId: data.userId,
          username,
          text: data.text,
          rating: data.rating || 0,
          date: new Date()
        });

        writeJSON("./database/products.json", products);
        res.end(JSON.stringify({ product }));
      } catch (err) {
        res.end(JSON.stringify({ error: "Failed to add comment" }));
      }
    });
    return;
  }

  res.end(JSON.stringify({ error: "Route not found" }));
};