const User       = require('../models/User');
const PendingOtp  = require('../models/PendingOtp');
const generateToken = require('../utils/generateToken');
const sendEmail   = require('../utils/sendEmail');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// @desc    Register user
// @route   POST /api/auth/register
const register = async (req, res) => {
  try {
    const { fullName, email, phone, password, role } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide fullName, email and password' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const user = await User.create({ fullName, email, phone, password, role: role || 'User' });

    const token = generateToken(user._id);
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get profile
// @route   GET /api/auth/profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -otp');
    res.json({ success: true, message: 'Profile fetched successfully', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
const logout = async (req, res) => {
  try {
    res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send OTP — stored in MongoDB (survives server restarts)
// @route   POST /api/auth/send-otp
const sendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

    const otp = generateOTP();

    /* Upsert — create or replace OTP for this email using explicit $set */
    await PendingOtp.findOneAndUpdate(
      { email: email.toLowerCase().trim() },
      { $set: { code: otp, createdAt: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    let emailSent = false;
    try {
      await sendEmail({
        to: email,
        subject: 'InternArea - Email Verification OTP',
        html: `
          <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border-radius:8px;border:1px solid #e2e8f0">
            <h2 style="color:#14b8a6">InternArea Verification</h2>
            <p>Your OTP for email verification is:</p>
            <div style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#8b5cf6;margin:16px 0">${otp}</div>
            <p style="color:#64748b">This OTP expires in <strong>5 minutes</strong>. Do not share it with anyone.</p>
          </div>
        `,
      });
      emailSent = true;
    } catch (emailErr) {
      console.warn('Email send failed (demo mode — OTP shown on screen):', emailErr.message);
    }

    res.json({
      success: true,
      message: emailSent ? 'OTP sent to your email' : 'OTP generated (demo mode)',
      emailSent,
      /* Show OTP on screen when email service is not configured */
      ...(emailSent ? {} : { demoOtp: otp }),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ success: false, message: 'Email and OTP are required' });

    const stored = await PendingOtp.findOne({ email: email.toLowerCase().trim() });
    if (!stored) {
      return res.status(400).json({ success: false, message: 'No OTP found. Please click Resend code and try again.' });
    }

    if (stored.code !== otp) {
      return res.status(400).json({ success: false, message: 'Incorrect OTP. Please check and try again.' });
    }

    /* Delete used OTP */
    await PendingOtp.deleteOne({ email: email.toLowerCase().trim() });

    /* If user already exists in DB (re-verification flow), mark verified */
    const user = await User.findOne({ email });
    if (user) {
      user.isVerified = true;
      user.otp = undefined;
      await user.save();
    }

    res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { register, login, getProfile, logout, sendOTP, verifyOTP };
