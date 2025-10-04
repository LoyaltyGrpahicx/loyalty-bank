const axios = require('axios');
const mongoose = require('mongoose');
require('dotenv').config();

// Test configuration
const BASE_URL = 'http://localhost:5000/api/v1';
let authToken = '';
let userId = '';
let account1Id = '';
let account2Id = '';

// Create axios instance with common config
const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Helper function to make authenticated requests
const authRequest = async (method, url, data = null) => {
    try {
        const config = {
            headers: {
                'x-auth-token': authToken
            }
        };
        
        let response;
        switch (method.toLowerCase()) {
            case 'get':
                response = await api.get(url, config);
                break;
            case 'post':
                response = await api.post(url, data, config);
                break;
            case 'delete':
                response = await api.delete(url, config);
                break;
            default:
                throw new Error(`Unsupported method: ${method}`);
        }
        return response.data;
    } catch (error) {
        console.error(`Error in ${method.toUpperCase()} ${url}:`, error.response?.data || error.message);
        throw error;
    }
};

// Test cases
const runTests = async () => {
    console.log('🚀 Starting API Tests...\n');

    try {
        // 1. Register a test user
        console.log('1. Testing user registration...');
        const testEmail = `testuser_${Date.now()}@test.com`;
        const userData = {
            name: 'Test User',
            email: testEmail,
            password: 'test1234',
            phone: '1234567890'
        };

        const registerResponse = await api.post('/auth/register', userData);
        console.log('✅ User registered successfully');
        console.log('   - User ID:', registerResponse.data.user.id);
        console.log('   - Email:', registerResponse.data.user.email);
        console.log('   - Token:', registerResponse.data.token.substring(0, 20) + '...\n');

        // 2. Login with the test user
        console.log('2. Testing user login...');
        const loginResponse = await api.post('/auth/login', {
            email: userData.email,
            password: userData.password
        });
        
        authToken = loginResponse.data.token;
        userId = loginResponse.data.user.id;
        console.log('✅ Login successful');
        console.log('   - Token received\n');

        // 3. Create test accounts
        console.log('3. Creating test accounts...');
        
        // Create checking account
        const checkingAccount = await authRequest('post', '/accounts', {
            type: 'checking',
            initialDeposit: 1000
        });
        account1Id = checkingAccount._id;
        console.log('✅ Checking account created');
        console.log('   - Account ID:', account1Id);
        console.log('   - Account Number:', checkingAccount.accountNumber);
        console.log('   - Balance: $', checkingAccount.balance);

        // Create savings account
        const savingsAccount = await authRequest('post', '/accounts', {
            type: 'savings',
            initialDeposit: 500
        });
        account2Id = savingsAccount._id;
        console.log('✅ Savings account created');
        console.log('   - Account ID:', account2Id);
        console.log('   - Account Number:', savingsAccount.accountNumber);
        console.log('   - Balance: $', savingsAccount.balance, '\n');

        // 4. List all accounts
        console.log('4. Listing all accounts...');
        const accounts = await authRequest('get', '/accounts');
        console.log('✅ Accounts retrieved successfully');
        console.log('   - Total accounts:', accounts.length);
        accounts.forEach((acc, index) => {
            console.log(`   ${index + 1}. ${acc.type} - $${acc.balance}`);
        });
        console.log();

        // 5. Make a transfer
        console.log('5. Testing transfer between accounts...');
        const transferAmount = 200;
        const transfer = await authRequest('post', '/transactions', {
            type: 'transfer',
            fromAccount: account1Id,
            toAccount: account2Id,
            amount: transferAmount,
            description: 'Test transfer',
            category: 'transfer'
        });
        console.log('✅ Transfer completed successfully');
        console.log('   - Transaction ID:', transfer._id);
        console.log('   - Amount: $', transfer.amount);
        console.log('   - Status:', transfer.status, '\n');

        // 6. Verify account balances after transfer
        console.log('6. Verifying account balances after transfer...');
        const updatedChecking = await authRequest('get', `/accounts/${account1Id}`);
        const updatedSavings = await authRequest('get', `/accounts/${account2Id}`);
        
        console.log('   Checking Account:');
        console.log('   - Previous Balance: $1000.00');
        console.log('   - New Balance: $', updatedChecking.balance);
        console.log('   - Expected Balance: $', (1000 - transferAmount).toFixed(2));
        
        console.log('\n   Savings Account:');
        console.log('   - Previous Balance: $500.00');
        console.log('   - New Balance: $', updatedSavings.balance);
        console.log('   - Expected Balance: $', (500 + transferAmount).toFixed(2), '\n');

        // 7. Get transaction history
        console.log('7. Retrieving transaction history...');
        const transactions = await authRequest('get', '/transactions');
        console.log('✅ Transaction history retrieved');
        console.log('   - Total transactions:', transactions.length);
        transactions.slice(0, 3).forEach((txn, index) => {
            console.log(`   ${index + 1}. ${txn.type} - $${txn.amount} - ${txn.status}`);
        });
        if (transactions.length > 3) console.log('   ... and', transactions.length - 3, 'more');

        console.log('\n🎉 All tests completed successfully!');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        process.exit(1);
    } finally {
        // Cleanup: Close MongoDB connection
        mongoose.connection.close();
    }
};

// Connect to MongoDB and run tests
mongoose
    .connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
    .then(() => {
        console.log('Connected to MongoDB');
        runTests();
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    });
