const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: function() {
            return this.type !== 'deposit';
        }
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: function() {
            return this.type !== 'withdrawal';
        }
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0.01
    },
    type: {
        type: String,
        enum: ['transfer', 'deposit', 'withdrawal', 'payment', 'refund'],
        required: true
    },
    description: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'cancelled'],
        default: 'pending'
    },
    reference: {
        type: String,
        unique: true
    },
    category: {
        type: String,
        enum: ['shopping', 'bills', 'salary', 'transfer', 'food', 'entertainment', 'other'],
        default: 'other'
    },
    metadata: {
        type: Map,
        of: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Generate reference number
transactionSchema.pre('save', async function(next) {
    if (this.isNew) {
        const count = await this.constructor.countDocuments();
        this.reference = 'TXN' + Date.now() + String(count + 1).padStart(6, '0');
    }
    next();
});

// Update account balances when a transaction is created
transactionSchema.post('save', async function(doc) {
    const Account = mongoose.model('Account');
    const session = await Account.startSession();
    
    try {
        await session.withTransaction(async () => {
            if (doc.type === 'transfer' || doc.type === 'payment') {
                // Deduct from source account
                await Account.findByIdAndUpdate(
                    doc.fromAccount,
                    { $inc: { balance: -doc.amount } },
                    { session }
                );
            }
            
            if (doc.type === 'transfer' || doc.type === 'deposit' || doc.type === 'refund') {
                // Add to destination account
                await Account.findByIdAndUpdate(
                    doc.toAccount,
                    { $inc: { balance: doc.amount } },
                    { session }
                );
            }
            
            // Mark transaction as completed
            doc.status = 'completed';
            await doc.save({ session });
        });
    } catch (error) {
        console.error('Transaction failed:', error);
        doc.status = 'failed';
        await doc.save();
    } finally {
        session.endSession();
    }
});

module.exports = mongoose.model('Transaction', transactionSchema);
