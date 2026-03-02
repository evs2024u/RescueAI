import nodemailer from "nodemailer";

const transporter = process.env.EMAIL_USER && process.env.EMAIL_PASS 
  ? nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })
  : null;

if (!transporter) {
  console.log("⚠️ Email service not configured - emails will be skipped");
}

export const sendAppointmentConfirmation = async (appointment) => {
  if (!transporter) {
    console.log("📧 Email skipped - not configured");
    return;
  }
  
  const donor = appointment.donor;
  const hospital = appointment.hospital;
  const bloodBank = appointment.bloodBank;
  const locationName = hospital?.name || bloodBank?.name || "Designated Location";
  const locationAddress = hospital?.address || bloodBank?.address || "";

  const mailOptions = {
    from: process.env.EMAIL_USER || "rescueblood@gmail.com",
    to: donor.email,
    subject: "Blood Donation Appointment Confirmed - RescueAI",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #C1403D 0%, #E07856 100%); padding: 30px; border-radius: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Appointment Confirmed!</h1>
        </div>
        
        <div style="padding: 30px; background: #f9f9f9; border-radius: 20px; margin-top: 20px;">
          <p style="font-size: 16px; color: #333;">Dear <strong>${donor.name}</strong>,</p>
          
          <p style="font-size: 14px; color: #555;">Your blood donation appointment has been scheduled successfully!</p>
          
          <div style="background: white; padding: 20px; border-radius: 15px; margin: 20px 0; border-left: 4px solid #C1403D;">
            <h3 style="margin: 0 0 15px 0; color: #C1403D;">Appointment Details</h3>
            <p style="margin: 8px 0;"><strong>Date:</strong> ${new Date(appointment.scheduledDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p style="margin: 8px 0;"><strong>Time:</strong> ${appointment.scheduledTime}</p>
            <p style="margin: 8px 0;"><strong>Location:</strong> ${locationName}</p>
            <p style="margin: 8px 0;"><strong>Address:</strong> ${locationAddress}</p>
            <p style="margin: 8px 0;"><strong>Blood Group:</strong> ${appointment.bloodGroup}</p>
          </div>
          
          <p style="font-size: 14px; color: #666;"><strong>Tips for your donation:</strong></p>
          <ul style="font-size: 14px; color: #666;">
            <li>Get plenty of sleep the night before</li>
            <li>Eat a healthy meal before donation</li>
            <li>Stay hydrated</li>
            <li>Bring a valid ID</li>
          </ul>
        </div>
        
        <div style="text-align: center; padding: 20px; color: #888; font-size: 12px;">
          <p>Thank you for being a life-saver!</p>
          <p>RescueAI Team</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Appointment confirmation email sent");
  } catch (error) {
    console.error("Error sending appointment confirmation:", error);
  }
};

export const sendDonationReminder = async (appointment) => {
  if (!transporter) {
    console.log("📧 Reminder email skipped - not configured");
    return;
  }

  const donor = appointment.donor;
  const hospital = appointment.hospital;
  const bloodBank = appointment.bloodBank;
  const locationName = hospital?.name || bloodBank?.name || "Designated Location";

  const mailOptions = {
    from: process.env.EMAIL_USER || "rescueblood@gmail.com",
    to: donor.email,
    subject: "Reminder: Your Blood Donation Appointment is Today!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #5A7A6B 0%, #2F4538 100%); padding: 30px; border-radius: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Reminder!</h1>
        </div>
        
        <div style="padding: 30px; background: #f9f9f9; border-radius: 20px; margin-top: 20px;">
          <p style="font-size: 16px; color: #333;">Dear <strong>${donor.name}</strong>,</p>
          
          <p style="font-size: 14px; color: #555;">This is a friendly reminder about your blood donation appointment today!</p>
          
          <div style="background: white; padding: 20px; border-radius: 15px; margin: 20px 0; border-left: 4px solid #5A7A6B;">
            <h3 style="margin: 0 0 15px 0; color: #5A7A6B;">Today's Appointment</h3>
            <p style="margin: 8px 0;"><strong>Time:</strong> ${appointment.scheduledTime}</p>
            <p style="margin: 8px 0;"><strong>Location:</strong> ${locationName}</p>
            <p style="margin: 8px 0;"><strong>Blood Group:</strong> ${appointment.bloodGroup}</p>
          </div>
          
          <p style="font-size: 14px; color: #666;">Please arrive 15 minutes early and bring a valid ID.</p>
        </div>
        
        <div style="text-align: center; padding: 20px; color: #888; font-size: 12px;">
          <p>Thank you for your life-saving contribution!</p>
          <p>RescueAI Team</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Donation reminder email sent");
  } catch (error) {
    console.error("Error sending reminder:", error);
  }
};

export const sendCertificate = async (donor, donation) => {
  if (!transporter) {
    console.log("📧 Certificate email skipped - not configured");
    return;
  }

  const certificateId = donation._id.toString().slice(-8).toUpperCase();
  const donationDate = new Date(donation.donationDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const mailOptions = {
    from: process.env.EMAIL_USER || "rescueblood@gmail.com",
    to: donor.email,
    subject: "Thank You for Donating Blood! - Your Certificate",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #C1403D 0%, #E07856 100%); padding: 30px; border-radius: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Certificate of Appreciation</h1>
        </div>
        
        <div style="padding: 30px; background: #f9f9f9; border-radius: 20px; margin-top: 20px; text-align: center;">
          <p style="font-size: 16px; color: #333;">Dear <strong>${donor.name}</strong>,</p>
          
          <p style="font-size: 14px; color: #555;">Thank you for your generous blood donation. Your contribution has helped save lives!</p>
          
          <div style="background: white; padding: 30px; border-radius: 15px; margin: 30px 0; border: 2px solid #C1403D;">
            <div style="font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 2px;">This certifies that</div>
            <h2 style="color: #C1403D; font-size: 28px; margin: 15px 0;">${donor.name}</h2>
            <div style="font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 2px;">has donated blood</div>
            <div style="font-size: 24px; color: #333; margin: 15px 0; font-weight: bold;">${donation.bloodGroup} (${donation.units}ml)</div>
            <div style="font-size: 14px; color: #666;">on ${donationDate}</div>
            <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee;">
              <div style="font-size: 10px; color: #888;">Certificate ID</div>
              <div style="font-size: 16px; color: #C1403D; font-weight: bold;">CERT-${certificateId}</div>
            </div>
          </div>
          
          <p style="font-size: 14px; color: #666;">Your donation makes a real difference in people's lives. Thank you for being a hero!</p>
        </div>
        
        <div style="text-align: center; padding: 20px; color: #888; font-size: 12px;">
          <p>RescueAI - Connecting Lives, Saving Futures</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Certificate email sent");
  } catch (error) {
    console.error("Error sending certificate:", error);
  }
};

export default transporter;
