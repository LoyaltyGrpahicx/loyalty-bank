const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const auth = require('../middleware/auth');
const Account = require('../models/Account');
const User = require('../models/User');

// @route   GET api/accounts
// @desc    Get all accounts for the logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const accounts = await Account.find({ user: req.user.id });
        res.json(accounts);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/accounts
// @desc    Create a new account
// @access  Private
router.post(
    '/',
    [
        auth,
        [
            check('type', 'Please include a valid account type')
                .isIn(['checking', 'savings', 'credit'])
        ]
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        try {
            const { type, initialDeposit = 0 } = req.body;
            
            const newAccount = new Account({
                user: req.user.id,
                type,
                balance: initialDeposit
            });

            const account = await newAccount.save();
            res.json(account);
        } catch (err) {
            console.error(err.message);
            res.status(500).send('Server Error');
        }
    }
);

// @route   GET api/accounts/:id
// @desc    Get account by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const account = await Account.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!account) {
            return res.status(404).json({ msg: 'Account not found' });
        }

        res.json(account);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Account not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/accounts/:id
// @desc    Delete account
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const account = await Account.findOneAndRemove({
            _id: req.params.id,
            user: req.user.id
        });

        if (!account) {
            return res.status(404).json({ msg: 'Account not found' });
        }

        res.json({ msg: 'Account removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Account not found' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
