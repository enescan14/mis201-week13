require("dotenv").config();
const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const PORT = 3000;
app.use(express.json());
app.use(express.static("public"));

if (!process.env.MONGO_URI) {
    console.error("Missing MONGO_URI. Create a .env file using .env.example.");
    process.exit(1);
}

const client = new MongoClient(process.env.MONGO_URI);

async function startServer() {
    try {
        await client.connect();
        console.log("Connected to MongoDB!");

        const db = client.db("mis201");
        const products = db.collection("products");

        // READ - Get all products
        app.get("/api/products", async (req, res) => {
            try {
                const result = await products.find({}).toArray();
                res.json(result);
            } catch (error) {
                res.status(500).json({ message: "Could not retrieve products" });
            }
        });

        // CREATE - Add a new product
        app.post("/api/products", async (req, res) => {
            const { name, price, stock } = req.body;
            if (typeof name !== "string" || !name.trim() ||
                !Number.isFinite(Number(price)) || Number(price) < 0 ||
                !Number.isInteger(Number(stock)) || Number(stock) < 0) {
                return res.status(400).json({ message: "Invalid product information" });
            }
            try {
                const newProduct = {
                    name: name.trim(),
                    price: Number(price),
                    stock: Number(stock)
                };
                const result = await products.insertOne(newProduct);
                res.status(201).json(result);
            } catch (error) {
                res.status(500).json({ message: "Could not add product" });
            }
        });

        // UPDATE - Update an existing product
        app.put("/api/products/:id", async (req, res) => {
            const id = req.params.id;
            const { name, price, stock } = req.body;

            if (!ObjectId.isValid(id)) {
                return res.status(400).json({ message: "Invalid ID" });
            }
            if (typeof name !== "string" || !name.trim() ||
                !Number.isFinite(Number(price)) || Number(price) < 0 ||
                !Number.isInteger(Number(stock)) || Number(stock) < 0) {
                return res.status(400).json({ message: "Invalid product information" });
            }
            try {
                const updatedProduct = {
                    name: name.trim(),
                    price: Number(price),
                    stock: Number(stock)
                };
                const result = await products.updateOne(
                    { _id: new ObjectId(id) },
                    { $set: updatedProduct }
                );
                if (result.matchedCount === 0) {
                    return res.status(404).json({ message: "Product not found" });
                }
                res.json(result);
            } catch (error) {
                res.status(500).json({ message: "Could not update product" });
            }
        });

        // DELETE - Delete a product
        app.delete("/api/products/:id", async (req, res) => {
            const id = req.params.id;
            if (!ObjectId.isValid(id)) {
                return res.status(400).json({ message: "Invalid ID" });
            }
            try {
                const result = await products.deleteOne(
                    { _id: new ObjectId(id) }
                );
                if (result.deletedCount === 0) {
                    return res.status(404).json({ message: "Product not found" });
                }
                res.json(result);
            } catch (error) {
                res.status(500).json({ message: "Could not delete product" });
            }
        });

        app.listen(PORT, () => {
            console.log("Server running at http://localhost:3000");
        });
    } catch (error) {
        console.error("Database connection failed:", error.message);
        await client.close();
        process.exit(1);
    }
}
startServer().catch(console.error);
