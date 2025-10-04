require('dotenv').config();
const mongoose = require('mongoose');

async function testConnection() {
    try {
        console.log('🔌 Attempting to connect to MongoDB...');
        
        // Set connection options
        const options = {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
        };

        // Attempt to connect
        await mongoose.connect(process.env.MONGO_URI, options);
        
        console.log('✅ Successfully connected to MongoDB!');
        
        // List all databases
        const dbs = await mongoose.connection.db.admin().listDatabases();
        console.log('\n📂 Available databases:');
        dbs.databases.forEach(db => console.log(`- ${db.name}`));
        
        // Check if our database exists
        const dbExists = dbs.databases.some(db => db.name === 'loyalty-bank');
        console.log(`\n${dbExists ? '✅' : '❌'} Database 'loyalty-bank' ${dbExists ? 'exists' : 'does not exist'}`);
        
        // List collections if database exists
        if (dbExists) {
            const collections = await mongoose.connection.db.listCollections().toArray();
            console.log('\n📋 Collections in loyalty-bank:');
            collections.forEach(collection => console.log(`- ${collection.name}`));
        }
        
    } catch (error) {
        console.error('❌ Connection failed:', error.message);
        if (error.name === 'MongoServerSelectionError') {
            console.log('\n🔍 Troubleshooting:');
            console.log('1. Make sure MongoDB is running on your system');
            console.log('2. Check if the connection string is correct:', process.env.MONGO_URI);
            console.log('3. Try running MongoDB Compass with the same connection string');
        }
    } finally {
        // Close the connection
        mongoose.connection.close();
        console.log('\n🔌 Connection closed');
    }
}

testConnection();
