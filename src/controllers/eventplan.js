// const jwt = require("jsonwebtoken");
// const coustomerEventModel = require("../models/customer");
// const { log } = require("winston");
// module.exports = {

//     eventplan: async (req, res) => {
//         try {
//             const { type, date, city, guests, budget, venuePreference, services, name, email, phoneNo, status } = req.body;
//             const data = await coustomerEventModel.create({
//                 type,
//                 date,
//                 city,
//                 guests,
//                 budget,
//                 venuePreference,
//                 services,
//                 name,
//                 email,
//                 phoneNo,
//                 status
//             })

//             return res.status(200).json({
//                 success: true,
//                 message: "Event add successful",
//                 data: data

//             });
//         } catch (error) {
//             console.error("login error:", error);
//             return res.status(500).json({ success: false, message: "Internal Server Error" });
//         }
//     },

//     showAllEvent: async (req, res) => {
//         try {
//             const data = await coustomerEventModel.find({})

//             return res.status(200).json({
//                 success: true,
//                 message: "Event add successful",
//                 data: data

//             });

//     } catch (error) {
//             console.error("login error:", error);
//             return res.status(500).json({ success: false, message: "Internal Server Error" });
//         }
//     },

//     updateClient: async (req, res) => {
//         try {
//             const { id } = req.params; // take id from URL params
//             const updateData = req.body; // fields to update

//             const updatedClient = await coustomerEventModel.findByIdAndUpdate(
//                 id,
//                 { $set: updateData },
//                 { new: true } // returns updated document
//             );

//             if (!updatedClient) {
//                 return res.status(404).json({
//                     success: false,
//                     message: "Client not found",
//                 });
//             }

//             return res.status(200).json({
//                 success: true,
//                 message: "Client updated successfully",
//                 data: updatedClient,
//             });
//         } catch (error) {
//             console.error("updateClient error:", error);
//             return res.status(500).json({
//                 success: false,
//                 message: "Internal Server Error",
//             });
//         }
//     },

//    sendEmailApproved: async (req, res) => {
//   try {
//     const { id } = req.params;

//     // Find customer by ID
//     const customer = await coustomerEventModel.findById(id);
//     if (!customer) {
//       return res.status(404).json({
//         success: false,
//         message: "Customer not found",
//       });
//     }

//     const { name, email, type, date, city, guests, budget, venuePreference, services, status } = customer;

//     // Check for email
//     if (!email) {
//       return res.status(400).json({
//         success: false,
//         message: "Customer email not found",
//       });
//     }

//     // Send only if status is Approved
//     if (status !== "Approved") {
//       return res.status(400).json({
//         success: false,
//         message: "Email will only be sent for approved bookings",
//       });
//     }

//     // Email subject and HTML content
//     const subject = " Your Booking Has Been Approved!";
//     const bodyHTML = `
//       <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9fafb; border-radius: 8px;">
//         <h2 style="color: #16a34a;">Your Booking Is Approved ✅</h2>
//         <p>Dear <strong>${name}</strong>,</p>
//         <p>We’re excited to let you know that your booking has been successfully <strong>approved</strong>!</p>
//         <h3 style="color: #1e3a8a;">Booking Details:</h3>
//         <ul>
//           <li><strong>Event Type:</strong> ${type}</li>
//           <li><strong>Date:</strong> ${date}</li>
//           <li><strong>City:</strong> ${city}</li>
//           <li><strong>Guests:</strong> ${guests}</li>
//           <li><strong>Budget:</strong> ₹${budget}</li>
//           <li><strong>Venue Preference:</strong> ${venuePreference}</li>
//           <li><strong>Services:</strong> ${Array.isArray(services) ? services.join(", ") : services}</li>
//         </ul>
//         <p>Our team will reach out to you shortly with further details.</p>
//         <p>Thank you for choosing <strong>OccasionSuper</strong>! </p>
//         <br />
//         <p style="color: #555;">Warm regards,<br><strong>OccasionSuper Team</strong></p>
//       </div>
//     `;

//     const mailOptions = {
//       from: `"OccasionSuper" <${process.env.SMTP_USER}>`,
//       to: email,
//       subject,
//       html: bodyHTML,
//     };

//     await transporter.sendMail(mailOptions);
//     console.log(` Approval email sent successfully to: ${email}`);

//     return res.status(200).json({
//       success: true,
//       message: `Approval email sent to ${email} successfully.`,
//     });
//   } catch (error) {
//     console.error(" Nodemailer Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to send approval email.",
//       error: error.message,
//     });
//   }
// },



// }









require("dotenv").config();
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const coustomerEventModel = require("../models/customer");
const { log } = require("winston");

// ✅ Create transporter (copied from your server.js)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ✅ Verify email configuration
transporter.verify((error, success) => {
  if (error) {
    console.log("❌ Email configuration error:", error.message);
  } else {
    console.log("✅ Email server is ready in eventplan controller");
  }
});

module.exports = {
  eventplan: async (req, res) => {
    try {
      const {
        type,
        date,
        city,
        guests,
        budget,
        venuePreference,
        services,
        name,
        email,
        phoneNo,
        status,
      } = req.body;

      const data = await coustomerEventModel.create({
        type,
        date,
        city,
        guests,
        budget,
        venuePreference,
        services,
        name,
        email,
        phoneNo,
        status,
      });

      return res.status(200).json({
        success: true,
        message: "Event add successful",
        data: data,
      });
    } catch (error) {
      console.error("eventplan error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  },

  showAllEvent: async (req, res) => {
    try {
      const data = await coustomerEventModel.find({});

      return res.status(200).json({
        success: true,
        message: "Events fetched successfully",
        data: data,
      });
    } catch (error) {
      console.error("showAllEvent error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  },

  updateClient: async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const updatedClient = await coustomerEventModel.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true }
      );

      if (!updatedClient) {
        return res.status(404).json({
          success: false,
          message: "Client not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Client updated successfully",
        data: updatedClient,
      });
    } catch (error) {
      console.error("updateClient error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  },

  sendEmailApproved: async (req, res) => {
    try {
      const { id } = req.params;

      // Find customer by ID
      const customer = await coustomerEventModel.findById(id);
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      const {
        name,
        email,
        type,
        date,
        city,
        guests,
        budget,
        venuePreference,
        services,
        status,
      } = customer;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: "Customer email not found",
        });
      }

      if (status !== "Approved") {
        return res.status(400).json({
          success: false,
          message: "Email will only be sent for approved bookings",
        });
      }

      const subject = "Your Booking Has Been Approved!";
      const bodyHTML = `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9fafb; border-radius: 8px;">
          <h2 style="color: #16a34a;">Your Booking Is Approved ✅</h2>
          <p>Dear <strong>${name}</strong>,</p>
          <p>We’re excited to let you know that your booking has been successfully <strong>approved</strong>!</p>
          <h3 style="color: #1e3a8a;">Booking Details:</h3>
          <ul>
            <li><strong>Event Type:</strong> ${type}</li>
            <li><strong>Date:</strong> ${date}</li>
            <li><strong>City:</strong> ${city}</li>
            <li><strong>Guests:</strong> ${guests}</li>
            <li><strong>Budget:</strong> ₹${budget}</li>
            <li><strong>Venue Preference:</strong> ${venuePreference}</li>
            <li><strong>Services:</strong> ${
              Array.isArray(services) ? services.join(", ") : services
            }</li>
          </ul>
          <p>Our team will reach out to you shortly with further details.</p>
          <p>Thank you for choosing <strong>OccasionSuper</strong>!</p>
          <br />
          <p style="color: #555;">Warm regards,<br><strong>OccasionSuper Team</strong></p>
        </div>
      `;

      const mailOptions = {
        from: `"OccasionSuper" <${process.env.SMTP_USER}>`,
        to: email,
        subject,
        html: bodyHTML,
      };

      await transporter.sendMail(mailOptions);
      console.log(`✅ Approval email sent successfully to: ${email}`);

      return res.status(200).json({
        success: true,
        message: `Approval email sent to ${email} successfully.`,
      });
    } catch (error) {
      console.error("❌ Nodemailer Error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to send approval email.",
        error: error.message,
      });
    }
  },

   sendEmailRejected: async (req, res) => {
    try {
      const { id } = req.params;

      // Find customer by ID
      const customer = await coustomerEventModel.findById(id);
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      const {
        name,
        email,
        type,
        date,
        city,
        guests,
        budget,
        venuePreference,
        services,
        status,
      } = customer;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: "Customer email not found",
        });
      }

      if (status !== "Reject") {
        return res.status(400).json({
          success: false,
          message: "Email will only be sent for rejeect bookings",
        });
      }

      const subject = "Your Booking Has Been Rejected!";
      const bodyHTML = `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #fff5f5; border-radius: 8px;">
        <h2 style="color: #dc2626;">Booking Rejected ❌</h2>
        <p>Dear <strong>${name}</strong>,</p>
        <p>We regret to inform you that your booking request has been <strong>rejected</strong> at this time.</p>
        <h3 style="color: #7f1d1d;">Booking Details:</h3>
        <ul>
          <li><strong>Event Type:</strong> ${type}</li>
          <li><strong>Date:</strong> ${date}</li>
          <li><strong>City:</strong> ${city}</li>
          <li><strong>Guests:</strong> ${guests}</li>
          <li><strong>Budget:</strong> ₹${budget}</li>
          <li><strong>Venue Preference:</strong> ${venuePreference}</li>
          <li><strong>Services:</strong> ${
            Array.isArray(services) ? services.join(", ") : services
          }</li>
        </ul>
        <p>We understand this may be disappointing, but we encourage you to reach out for alternative dates or arrangements.</p>
        <p>Our team will be happy to help you plan your event in the future.</p>
        <br />
        <p style="color: #555;">Warm regards,<br><strong>OccasionSuper Team</strong></p>
      </div>
      `;

      const mailOptions = {
        from: `"Ovevents" <${process.env.SMTP_USER}>`,
        to: email,
        subject,
        html: bodyHTML,
      };

      await transporter.sendMail(mailOptions);
      console.log(`Rejected email sent successfully to: ${email}`);

      return res.status(200).json({
        success: true,
        message: `Rejected email sent to ${email} successfully.`,
      });
    } catch (error) {
      console.error("❌ Nodemailer Error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to send approval email.",
        error: error.message,
      });
    }
  },
};
