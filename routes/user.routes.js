const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body,validationResult } = require('express-validator');
const userModel = require('../models/user.models');

function getTokenFromRequest(req) {
  const cookieHeader = req.headers.cookie || '';
  const tokenMatch = cookieHeader.match(/(?:^|; )token=([^;]+)/);
  return tokenMatch ? decodeURIComponent(tokenMatch[1]) : null;
}

function hasValidToken(req) {
  const token = getTokenFromRequest(req);

  if (!token) {
    return false;
  }

  try {
    jwt.verify(token, process.env.JWT_SECRET);
    return true;
  } catch (error) {
    return false;
  }
}

router.get('/profile', (req, res) => {
  res.render('profile');
});

router.get('/register', (req, res) => {
  if (hasValidToken(req)) {
    return res.redirect('/home');
  }

  res.render('register');
});

router.post('/register',
  body('email').trim().isEmail().withMessage('Please enter a valid email address.'),
  body('password').trim().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
  body('username').trim().notEmpty().withMessage('Username is required.'),
  async (req, res) => {
    const errors = validationResult(req);
    
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array(),message:'Validation failed' });
      }
    const { username, email, password } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = await userModel.create({ username, email, password: hashedPassword });
    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email, username: newUser.username },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    return res.redirect('/home');
});

router.get('/login', (req, res) => {
  if (hasValidToken(req)) {
    return res.redirect('/home');
  }

  res.render('login');
});


router.post(
  '/login',
  body('username').trim().notEmpty().withMessage('Username is required.'),
  body('password').trim().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array(), message: 'Validation failed' });
    }

    const { username, password } = req.body;
    const user = await userModel.findOne({ username });



    if (!user) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
    return res.redirect('/home');
  }
);
module.exports = router;