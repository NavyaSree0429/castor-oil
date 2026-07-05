const Complaint = require("../models/Complaint");
const User = require("../models/User");
const Notification = require("../models/Notification");
const jwt = require("jsonwebtoken");

exports.createComplaint = async (req, res) => {
  try {
    const { productId, complaintMessage, name, email, subject } = req.body;

    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer")) {
      const token = authHeader.split(" ")[1];
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.userId || decoded.id;
      } catch (err) {
        // If token is expired or invalid, we continue as guest
      }
    }

    const data = {
      complaintMessage,
    };

    if (userId) {
      data.user = userId;
    } else {
      if (!name || !email) {
        return res.status(400).json({
          success: false,
          message: "Name and email are required for contact submissions.",
        });
      }
      data.name = name;
      data.email = email;
    }

    if (productId && productId !== "") {
      data.product = productId;
    }

    if (subject) {
      data.subject = subject;
    }

    const complaint = await Complaint.create(data);

    // Notify all admins about the new support ticket
    try {
      const admins = await User.find({ role: "admin" });
      let senderName = "Guest Client";
      if (userId) {
        const sendingUser = await User.findById(userId);
        if (sendingUser) {
          senderName = `${sendingUser.name} (${sendingUser.email})`;
        } else {
          senderName = "Registered User";
        }
      } else if (name || email) {
        senderName = `${name || "Guest"} (${email || "No email"})`;
      }

      for (const admin of admins) {
        await Notification.create({
          user: admin._id,
          title: "New Support Ticket",
          message: `Ticket "${subject || "General Inquiry"}" raised by ${senderName}.`,
          type: "alert",
        });
      }
    } catch (err) {
      console.error("Error creating notifications for admins:", err);
    }

    res.status(201).json({
      success: true,
      message: "Message submitted successfully",
      complaint,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      user: req.userId,
    })
      .populate("product", "name")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      complaints,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("user", "name email")
      .populate("product", "name")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      complaints,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateComplaintStatus = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        status: req.body.status,
      },
      {
        new: true,
      }
    );

    res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};