require("dotenv").config();
const { MongoClient } = require("mongodb");
const client = new MongoClient(process.env.MONGO_URI);

async function main() {
    try {
        await client.connect();
        console.log("Connected to MongoDB!");

        const db = client.db("mis201");
        const collection = db.collection("products");
        const products = await collection.find({}).toArray();
        console.log(products);
    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await client.close();
    }
}
main();
