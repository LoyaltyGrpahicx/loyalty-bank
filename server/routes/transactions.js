const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const auth = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');

// @route   GET api/transactions
// @desc    Get all transactions for the logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const transactions = await Transaction.find({
            $or: [
                { user: req.user.id },
                { fromAccount: { $in: await Account.find({ user: req.user.id }).select('_id') } },
                { toAccount: { $in: await Account.find({ user: req.user.id }).select('_id') } }
            ]
        })
            .sort({ createdAt: -1 })
            .populate('fromAccount toAccount', 'accountNumber type');

        res.json(transactions);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/transactions
// @desc    Create a new transaction
// @access  Private
router.post(
    '/',
    [
        auth,
        [
            check('type', 'Please include a valid transaction type')
                .isIn(['transfer', 'deposit', 'withdrawal', 'payment', 'refund']),
            check('amount', 'Please include a valid amount').isFloat({ min: 0.01 }),
            check('description', 'Description is required').not().isEmpty()
        ]
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const session = await Transaction.startSession();
        session.startTransaction();

        try {
            const { type, fromAccount, toAccount, amount, description, category = 'other' } = req.body;
            const userId = req.user.id;

            // Verify accounts exist and user has permission
            if (type !== 'deposit') {
                const sourceAccount = await Account.findOne({
                    _id: fromAccount,
                    user: userId
                }).session(session);

                if (!sourceAccount) {
                    await session.abortTransaction();
                    return res.status(404).json({ msg: 'Source account not found' });
                }

                if (sourceAccount.balance < amount) {
                    await session.abortTransaction();
                    return res.status(400).json({ msg: 'Insufficient funds' });
                }
            }

            if (type !== 'withdrawal') {
                const destAccount = await Account.findById(toAccount).session(session);
                if (!destAccount) {
                    await session.abortTransaction();
                    return res.status(404).json({ msg: 'Destination account not found' });
                }
            }

            const transaction = new Transaction({
                fromAccount: type !== 'deposit' ? fromAccount : null,
                toAccount: type !== 'withdrawal' ? toAccount : null,
                user: userId,
                amount,
                type,
                description,
                category,
                status: 'pending'
            });

            await transaction.save({ session });
            
            // Update account balances in the same transaction
            if (type === 'transfer' || type === 'payment') {
                await Account.findByIdAndUpdate(
                    fromAccount,
                    { $inc: { balance: -amount } },
                    { session }
                );
            }
            
            if (type === 'transfer' || type === 'deposit' || type === 'refund') {
                await Account.findByIdAndUpdate(
                    toAccount,
                    { $inc: { balance: amount } },
                    { session }
                );
            }

            transaction.status = 'completed';
            await transaction.save({ session });
            
            await session.commitTransaction();
            session.endSession();

            const populatedTransaction = await Transaction.findById(transaction._id)
                .populate('fromAccount toAccount', 'accountNumber type');

            res.json(populatedTransaction);
        } catch (err) {
            await session.abortTransaction();
            console.error(err.message);
            res.status(500).send('Server Error');
        } finally {
            session.endSession();
        }
    }
);

// @route   GET api/transactions/:id
// @desc    Get transaction by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const transaction = await Transaction.findOne({
            _id: req.params.id,
            $or: [
                { user: req.user.id },
                { fromAccount: { $in: await Account.find({ user: req.user.id }).select('_id') } },
                { toAccount: { $in: await Account.find({ user: req.user.id }).select('_id') } }
            ]
        }).populate('fromAccount toAccount', 'accountNumber type');

        if (!transaction) {
            return res.status(404).json({ msg: 'Transaction not found' });
        }

        res.json(transaction);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Transaction not found' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
