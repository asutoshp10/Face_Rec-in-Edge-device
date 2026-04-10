const nodemailer = require('nodemailer');

let transporter = null;

const initTransporter = () => {
  if (transporter) return transporter;

  const config = {
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.MAIL_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  };

  transporter = nodemailer.createTransport(config);

  transporter.verify((error) => {
    if (error) {
      console.log('[Email] SMTP connection failed:', error.message);
      console.log('[Email] Email notifications will be logged to console only');
    } else {
      console.log('[Email] SMTP server ready');
    }
  });

  return transporter;
};

const sendAttendanceEmail = async (employeeName, timestamp, status, imagePath) => {
  const fromEmail = process.env.FROM_EMAIL || 'noreply@faceattend.local';
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@faceattend.local';

  const formattedTime = new Date(timestamp).toLocaleString('en-US', {
    dateStyle: 'full',
    timeStyle: 'long',
  });

  const mailOptions = {
    from: `"FaceAttend System" <${fromEmail}>`,
    to: adminEmail,
    subject: `Attendance Alert: ${employeeName} - ${status.toUpperCase()}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
        <div style="background-color: white; border-radius: 10px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #333; margin-top: 0;">Attendance Notification</h2>
          <div style="background-color: ${status === 'present' ? '#d4edda' : status === 'late' ? '#fff3cd' : '#f8d7da'}; 
                      border-left: 4px solid ${status === 'present' ? '#28a745' : status === 'late' ? '#ffc107' : '#dc3545'}; 
                      padding: 15px; margin: 20px 0; border-radius: 5px;">
            <p style="margin: 0; font-size: 16px; color: #333;">
              <strong>${employeeName}</strong> has been marked <strong>${status.toUpperCase()}</strong>
            </p>
          </div>
          <div style="margin: 20px 0;">
            <p style="color: #666; margin: 5px 0;"><strong>Employee:</strong> ${employeeName}</p>
            <p style="color: #666; margin: 5px 0;"><strong>Status:</strong> ${status}</p>
            <p style="color: #666; margin: 5px 0;"><strong>Timestamp:</strong> ${formattedTime}</p>
            ${imagePath ? `<p style="color: #666; margin: 5px 0;"><strong>Capture:</strong> ${imagePath}</p>` : ''}
          </div>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #999; font-size: 12px; margin: 0;">
            This is an automated notification from the FaceAttend System.
          </p>
        </div>
      </div>
    `,
  };

  try {
    const transport = initTransporter();
    
    if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
      console.log('[Email] Email credentials not configured. Logging to console:');
      console.log(`[Email] To: ${adminEmail}`);
      console.log(`[Email] Subject: ${mailOptions.subject}`);
      console.log(`[Email] Employee: ${employeeName}, Status: ${status}, Time: ${formattedTime}`);
      return { success: true, mode: 'console' };
    }

    const info = await transport.sendMail(mailOptions);
    console.log(`[Email] Sent to ${adminEmail}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('[Email] Failed to send:', error.message);
    console.log('[Email] Fallback - logging to console:');
    console.log(`[Email] To: ${adminEmail}`);
    console.log(`[Email] Subject: ${mailOptions.subject}`);
    console.log(`[Email] Employee: ${employeeName}, Status: ${status}, Time: ${formattedTime}`);
    return { success: false, error: error.message };
  }
};

module.exports = { sendAttendanceEmail };
