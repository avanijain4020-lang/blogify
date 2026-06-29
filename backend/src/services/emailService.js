import nodemailer from 'nodemailer';

export const sendEmail = async ({ to, subject, html }) => {
  try {
    // If credentials are mock or not set, log them
    if (
      !process.env.SMTP_HOST ||
      process.env.SMTP_USER === 'mock_user' ||
      process.env.NODE_ENV === 'test'
    ) {
      console.log('================ MOCK EMAIL SENT ================');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Body: ${html}`);
      console.log('=================================================');
      return { message: 'Mock email sent successfully' };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@blogify.com',
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`Email sending failed: ${error.message}`);
    // Do not crash the app if email sending fails
    return null;
  }
};

// Send notification to author when someone comments on their post
export const sendCommentNotification = async (authorEmail, authorName, commenterName, blogTitle, commentText) => {
  const subject = `New Comment on your post: "${blogTitle}"`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #4f46e5; margin-bottom: 20px;">Hello ${authorName}!</h2>
      <p style="font-size: 16px; color: #334155;">
        <strong>${commenterName}</strong> left a comment on your blog post <span style="color: #4f46e5; font-weight: bold;">"${blogTitle}"</span>:
      </p>
      <blockquote style="background-color: #f8fafc; border-left: 4px solid #4f46e5; padding: 15px; margin: 20px 0; color: #475569; font-style: italic;">
        "${commentText}"
      </blockquote>
      <p style="font-size: 14px; color: #64748b;">
        Log in to your dashboard to manage comments and posts.
      </p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="font-size: 12px; color: #94a3b8; text-align: center;">
        Blogify Inc. &copy; 2026. All rights reserved.
      </p>
    </div>
  `;

  return await sendEmail({ to: authorEmail, subject, html });
};

// Send welcome email on registration
export const sendWelcomeEmail = async (userEmail, username) => {
  const subject = `Welcome to Blogify, ${username}!`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #4f46e5; margin-bottom: 20px;">Welcome to Blogify!</h2>
      <p style="font-size: 16px; color: #334155;">
        Hi <strong>${username}</strong>,
      </p>
      <p style="font-size: 16px; color: #334155; line-height: 1.5;">
        Thank you for joining our community. Blogify is a premium blogging platform where you can read, write, and share your ideas with the world.
      </p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="http://localhost:5173" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
          Go to Feed
        </a>
      </div>
      <p style="font-size: 14px; color: #64748b;">
        If you have any questions, feel free to reply to this email.
      </p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="font-size: 12px; color: #94a3b8; text-align: center;">
        Blogify Inc. &copy; 2026. All rights reserved.
      </p>
    </div>
  `;

  return await sendEmail({ to: userEmail, subject, html });
};
