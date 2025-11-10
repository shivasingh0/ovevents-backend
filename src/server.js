
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const allowedOrigins = [
  "http://localhost:5173",
  "https://ocassion-super-eta.vercel.app",
  "https://ocassion-super-rho.vercel.app",
  "https://ocassion-super.vercel.app",
  process.env.CLIENT_URL,
].filter(Boolean);



const multer = require("multer");
const streamifier = require("streamifier");
const { v2: cloudinary } = require("cloudinary");
const helmet = require("helmet");
const nodemailer = require("nodemailer");
const connectDB = require("./config/db");
const blogModel = require('./models/blogs');

// Import Routes
const { vendorRegisterRoute } = require("./routes/vendorRegisterRoute");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");
const vendorProfileRoutes = require("./routes/vendorProfileRoutes");
const mailRoutes = require("./routes/mailRoutes");
const UserModel = require("./models/user");
const { log } = require("winston");
// const customerRoutes = require("./routes/customerRoutes");



// Initialize Express
const app = express();
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
const upload = multer();
const PORT = process.env.PORT || 3000;


app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const eventplanner = require("./routes/eventplanner")

app.use("/api/eventplan", eventplanner)

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Verify email configuration
transporter.verify((error, success) => {
  if (error) {
    console.log("❌ Email configuration error:", error.message);
  } else {
    console.log("✅ Email server is ready");
  }
});


connectDB()
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((error) => {
    console.error("❌ Database connection failed:", error.message);
    console.log("⚠️  Server will start without database connection");
  });

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "OccasionSuper backend is running 🚀",
    status: "active",
    timestamp: new Date().toISOString(),
  });
});



// API Routes
app.use("/api/register/vendor", vendorRegisterRoute);
app.use("/api", authRoutes);
app.use("/api", vendorProfileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/vendorEmail", mailRoutes);

// app.use("/api/admin/customers", customerRoutes);

// app.post("/api/save-data", async (req, res) => {
//         try {
//             let { email, password } = req.body || {};
//             let createUser = await User.create({email,password})
//             return res.status(200).json({
//                 success: true,
//                 message: "data saved successfully",
//                 data: createUser
//             });

//         } catch (error) {
//             console.error("login error:", error);
//             return res.status(500).json({ success: false, message: "Internal Server Error" });
//         }
//     },)



app.post("/api/send-credentials", async (req, res) => {
  try {
    const { email, password, isPasswordReset } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Email content
    const subject = isPasswordReset
      ? "Your Password Has Been Reset"
      : "Your New Account Credentials";

    const bodyText = isPasswordReset
      ? "<p>Your password for the vendor portal has been successfully reset. Use the temporary password below to log in immediately and change it.</p>"
      : "<p>Welcome to our vendor portal! Here are your initial credentials:</p>";

    const mailOptions = {
      from: `"OccasionSuper Support" <${process.env.SMTP_USER}>`,
      to: email,
      subject: subject,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
          <h2 style="color: #4f46e5;">${subject}</h2>
          ${bodyText}
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <tr>
              <td style="padding: 10px; border: 1px solid #eee; background-color: #f7f7f7; width: 30%;"><strong>Email:</strong></td>
              <td style="padding: 10px; border: 1px solid #eee;">${email}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #eee; background-color: #f7f7f7;"><strong>Temporary Password:</strong></td>
              <td style="padding: 10px; border: 1px solid #eee; font-weight: bold; color: #b91c1c;">${password}</td>
            </tr>
          </table>
          <p style="margin-top: 20px;">Please change this temporary password after logging in for security purposes.</p>
          <p>Thank you,<br><strong>OccasionSuper Team</strong></p>
        </div>
      `,
    };

    // Send email
    await transporter.sendMail(mailOptions);
    console.log(` Email sent successfully to: ${email}`);

    res.status(200).json({
      success: true,
      message: `Email sent to ${email} successfully.`,
    });
  } catch (error) {
    console.error(" Nodemailer Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send email.",
      error: error.message,
    });
  }
});


app.post("/api/send-msg", async (req, res) => {
  try {
    const { email, msg } = req.body;

    // Validate input
    if (!email || !msg) {
      return res.status(400).json({
        success: false,
        message: "Email and message are required.",
      });
    }
    const subject = "Rejction"
    const bodyText = "reject"
    const mailOptions = {
      from: `"OccasionSuper Support" <${process.env.SMTP_USER}>`,
      to: email,
      subject: subject,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
          <h2 style="color: #4f46e5;">${subject}</h2>
          ${bodyText}
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <tr>
              <td style="padding: 10px; border: 1px solid #eee; background-color: #f7f7f7; width: 30%;"><strong>Email:</strong></td>
              <td style="padding: 10px; border: 1px solid #eee;">${email}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #eee; background-color: #f7f7f7;"><strong>Message</strong></td>
              <td style="padding: 10px; border: 1px solid #eee; font-weight: bold; color: #b91c1c;">${msg}</td>
            </tr>
          </table>
          <p style="margin-top: 20px;">Reject for some resion</p>
          <p>Thank you,<br><strong>OccasionSuper Team</strong></p>
        </div>
      `,
    };

    // Send email
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent successfully to: ${email}`);

    res.status(200).json({
      success: true,
      message: `Email sent to ${email} successfully.`,
    });
  } catch (error) {
    console.error("❌ Nodemailer Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send email.",
      error: error.message,
    });
  }
});










// City search endpoint
app.get("/api/cities", async (req, res) => {
  const query = req.query.q;

  if (!query) {
    return res.status(400).json({ error: "Query parameter 'q' is required" });
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        query
      )}&countrycodes=in&format=json&limit=5`,
      {
        headers: {
          "User-Agent": "EventPlannerApp/1.0 (infooccasionsuper@gmail.com)",
          "Accept-Language": "en",
        },
      }
    );

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("❌ Nominatim fetch failed:", error);
    res.status(500).json({ error: "Failed to fetch cities" });
  }
});

// get and post for blog

app.get('/blog', async (req, res) => {
  const blogs = await blogModel.find();
  res.send(blogs);
})

app.post('/blog/createBlog', async (req, res) => {
  let { image, title, para } = req.body;
  const blog = await blogModel.create({
    image,
    title,
    para
  })
  res.send(blog);
})

app.put('/blog/update/:id', async (req, res) => {
  try {
    let { image, para, title } = req.body
    let user = await blogModel.findOneAndUpdate({ _id: req.params.id }, { title: title, para: para, image: image }, { new: true });
    res.json(user);
  } catch (error) {
    console.log("Error is :", error);
  }
})

app.delete('/blog/delete/:id', async (req, res) => {
  let user = await blogModel.findOneAndDelete({ _id: req.params.id });
  res.json(user);
})


// Vendor registration endpoint
app.post("/api/vendors", (req, res) => {
  console.log("📝 Vendor registration data:", req.body);
  res.json({
    success: true,
    message: "Vendor registered successfully ✅",
  });
});

// File upload endpoint (Cloudinary)
app.post("/api/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: "auto", folder: "vendor_uploads" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      streamifier.createReadStream(req.file.buffer).pipe(stream);
    });

    res.json({
      success: true,
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (error) {
    console.error("❌ Upload failed:", error);
    res.status(500).json({
      success: false,
      error: "Upload failed",
      details: error.message,
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.originalUrl,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// for reject send the email



app.listen(PORT, () => {
  console.log(" OccasionSuper backend is running");
  console.log(` Server is listening on port ${PORT}`);
  console.log(` Environment: ${process.env.NODE_ENV || "production"}`);
});

module.exports = app;