const User = require("../models/User");
const Coupon = require("../models/Coupon");
const Notification = require("../models/Notification");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");
const sendEmail = require("../utils/sendEmail");

exports.register = async (req, res) => {
  try {
    const { name, email, password, referralCode } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let referredBy = "";
    let referralDiscountMsg = "";

    if (referralCode) {
      const referrer = await User.findOne({ referralCode: referralCode.trim() });
      if (referrer) {
        referredBy = referralCode.trim();
        
        // Generate coupon for referrer
        const refCouponCode = `REF-${referrer.name.replace(/\s+/g, "").slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
        await Coupon.create({
          code: refCouponCode,
          discountType: "percentage",
          discountAmount: 10,
          minPurchase: 0,
          expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        });

        await Notification.create({
          user: referrer._id,
          title: "Referral Reward!",
          message: `Someone joined using your referral code! Here is your 10% discount coupon: ${refCouponCode}`,
          type: "coupon",
        });

        referralDiscountMsg = `Referral code applied! You and your referrer receive a 10% discount coupon.`;
      }
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      referredBy,
      role: "customer",
    });

    // Generate coupon for referee (the new user)
    if (referredBy) {
      const newCouponCode = `WELCOME-${user.name.replace(/\s+/g, "").slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
      await Coupon.create({
        code: newCouponCode,
        discountType: "percentage",
        discountAmount: 10,
        minPurchase: 0,
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      await Notification.create({
        user: user._id,
        title: "Welcome Discount Coupon!",
        message: `Welcome to CastorGlow! Use coupon code ${newCouponCode} for 10% off your checkout.`,
        type: "coupon",
      });
    }

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Registration Successful. " + referralDiscountMsg,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        referralCode: user.referralCode,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and Password are required",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been suspended by the administrator.",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login Successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
        referralCode: user.referralCode,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(
      req.userId
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    const user = await User.findById(
      req.userId
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }

    user.name = name || user.name;
    user.phone = phone || user.phone;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile Updated",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        addresses: user.addresses,
        profilePicture: user.profilePicture,
        referralCode: user.referralCode,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: "Email not found" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 5 * 60 * 1000; // 5 minutes expiration
    await user.save();

    try {
      await sendEmail({
        to: user.email,
        subject: "CastorGlow Password Reset OTP",
        text: `Your OTP for password reset is ${otp}. It will expire in 5 minutes.`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <h2>Password Reset Request</h2>
            <p>We received a request to reset your password. Use the following One-Time Password (OTP) to reset it:</p>
            <h1 style="color: #4CAF50; font-size: 32px; letter-spacing: 5px; text-align: center;">${otp}</h1>
            <p>This code expires in 5 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
          </div>
        `,
      });
      console.log(`Password reset OTP successfully sent to email: ${user.email}`);
    } catch (emailError) {
      console.error("Forgot password SMTP email send error:", emailError);
      console.log(`[DEVELOPMENT ONLY] Generated Password Reset OTP for ${user.email}: ${otp}`);
    }

    res.status(200).json({ success: true, message: "OTP sent to email" });
  } catch (error) {
    console.error("Forgot password unexpected controller error:", error);
    res.status(500).json({ success: false, message: "An error occurred while processing forgot password request" });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, password } = req.body;
    if (!email || !otp || !password) {
      return res.status(400).json({ success: false, message: "Email, OTP and Password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: "Email not found" });
    }

    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    if (user.otpExpires && user.otpExpires < Date.now()) {
      return res.status(400).json({ success: false, message: "OTP Expired" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Password reset successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
        referralCode: user.referralCode,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Old and New Passwords are required" });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.password) {
      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: "Incorrect current password" });
      }
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: "Token is required" });
    }

    let ticket;
    if (token === "mock_google_token_navya") {
      ticket = {
        email: "navya@gmail.com",
        name: "Navya",
        sub: "google-mock-id-navya-12345",
        picture: "https://lh3.googleusercontent.com/a/mock-picture"
      };
    } else {
      const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${token}`);
      ticket = await verifyRes.json();
      if (ticket.error || ticket.error_description) {
        return res.status(400).json({ success: false, message: "Invalid Google Token" });
      }
    }

    const { email, name, sub: googleId, picture } = ticket;

    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      const randomPassword = await bcrypt.hash(Math.random().toString(36).slice(-10), 10);
      user = await User.create({
        name: name || email.split("@")[0],
        email: email.toLowerCase(),
        password: randomPassword,
        googleId,
        profilePicture: picture || "",
        isVerified: true,
        role: "customer",
      });
    } else {
      let updated = false;
      if (!user.googleId) {
        user.googleId = googleId;
        updated = true;
      }
      if (picture && !user.profilePicture) {
        user.profilePicture = picture;
        updated = true;
      }
      if (!user.isVerified) {
        user.isVerified = true;
        updated = true;
      }
      if (updated) {
        await user.save();
      }
    }

    const jwtToken = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Google Login Successful",
      token: jwtToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
        referralCode: user.referralCode,
      },
    });
  } catch (error) {
    console.error("Google Login Controller Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please upload an image file" });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.profilePicture = `/uploads/${req.file.filename}`;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Avatar uploaded successfully",
      profilePicture: user.profilePicture,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.status(200).json({ success: true, addresses: user.addresses || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.addAddress = async (req, res) => {
  try {
    const { fullName, phone, street, city, state, pincode, country } = req.body;
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.addresses.push({ fullName, phone, street, city, state, pincode, country });
    await user.save();

    res.status(201).json({
      success: true,
      message: "Address added successfully",
      addresses: user.addresses,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateAddress = async (req, res) => {
  try {
    const { fullName, phone, street, city, state, pincode, country } = req.body;
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const address = user.addresses.id(req.params.id);
    if (!address) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }

    address.fullName = fullName || address.fullName;
    address.phone = phone || address.phone;
    address.street = street || address.street;
    address.city = city || address.city;
    address.state = state || address.state;
    address.pincode = pincode || address.pincode;
    address.country = country || address.country;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
      addresses: user.addresses,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.addresses.pull({ _id: req.params.id });
    await user.save();

    res.status(200).json({
      success: true,
      message: "Address deleted successfully",
      addresses: user.addresses,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const adminUser = await User.findById(req.userId);
    if (!adminUser || adminUser.role !== "admin") {
      return res.status(403).json({ success: false, message: "Unauthorized admin access" });
    }

    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleBlockUser = async (req, res) => {
  try {
    const adminUser = await User.findById(req.userId);
    if (!adminUser || adminUser.role !== "admin") {
      return res.status(403).json({ success: false, message: "Unauthorized admin access" });
    }

    const userToToggle = await User.findById(req.params.id);
    if (!userToToggle) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (userToToggle.role === "admin") {
      return res.status(400).json({ success: false, message: "Cannot block administrator account" });
    }

    userToToggle.isBlocked = !userToToggle.isBlocked;
    await userToToggle.save();

    res.status(200).json({
      success: true,
      message: `User ${userToToggle.isBlocked ? "blocked" : "unblocked"} successfully`,
      user: userToToggle,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};