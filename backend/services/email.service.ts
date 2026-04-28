import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'test@example.com',
    pass: process.env.EMAIL_PASS || 'password',
  },
})

export async function sendManagerVerificationEmail(
  targetEmail: string,
  employeeName: string,
  companyName: string,
  designation: string,
  employeeEmail: string,
  employerName: string = 'Manager'
) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('[email.service] EMAIL_USER or EMAIL_PASS not set in .env. Skipping email sending.')
    return { success: false, reason: 'Credentials not configured' }
  }

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'
  const verificationLink = `${frontendUrl}/register?role=employer`

  const mailOptions = {
    from: `"Hireabl" <${process.env.EMAIL_USER}>`,
    to: targetEmail,
    subject: `Verify Employee Association on Hireabl`,
    text: `Hi ${employerName},\n\n${employeeName} has listed your company (${companyName}) on Hireabl — a platform that helps recognize and verify high-performing employees.\n\nEmployee Details:\nName: ${employeeName}\nEmail: ${employeeEmail}\nDesignation: ${designation}\n\nVerify Employee: ${verificationLink}\n\nYour quick verification will help ensure that genuine, high-performing employees get the recognition they deserve.\n\nThanks,\nTeam Hireabl`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; color: #333;">
        <p>Hi ${employerName},</p>
        
        <p><strong>${employeeName}</strong> has listed your company (<strong>${companyName}</strong>) on Hireabl — a platform that helps recognize and verify high-performing employees.</p>
        
        <div style="background-color: #f9fafb; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <p style="margin-top: 0; font-weight: bold;">Employee Details:</p>
          <p style="margin: 5px 0;"><strong>Name:</strong> ${employeeName}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${employeeEmail}</p>
          <p style="margin: 5px 0;"><strong>Designation:</strong> ${designation}</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationLink}" style="background-color: #0052FF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Register & Verify Employee</a>
        </div>
        
        <p>Your quick verification will help ensure that genuine, high-performing employees get the recognition they deserve.</p>
        
        <p style="margin-top: 30px;">
          Thanks,<br>
          <strong>Team Hireabl</strong>
        </p>
      </div>
    `,
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log(`[email.service] Email sent to ${targetEmail}: ${info.response}`)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error(`[email.service] Error sending email to ${targetEmail}:`, error)
    return { success: false, error }
  }
}
