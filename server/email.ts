import { MailService } from '@sendgrid/mail';

// Email service configuration
class EmailService {
  private mailService: MailService | null = null;
  private isConfigured = false;

  constructor() {
    this.init();
  }

  private init() {
    if (process.env.SENDGRID_API_KEY) {
      this.mailService = new MailService();
      this.mailService.setApiKey(process.env.SENDGRID_API_KEY);
      this.isConfigured = true;
    }
  }

  // Check if email service is available
  isAvailable(): boolean {
    return this.isConfigured && this.mailService !== null;
  }

  // Send payment reminder email
  async sendPaymentReminder(data: {
    to: string;
    studentName: string;
    universityName: string;
    invoiceAmount: string;
    dueDate: string;
    invoiceId: number;
  }): Promise<boolean> {
    if (!this.isAvailable()) {
      console.log(`[EMAIL SIMULATION] Payment reminder would be sent to: ${data.to}`);
      console.log(`Subject: Payment Reminder - Invoice #${data.invoiceId}`);
      console.log(`Student: ${data.studentName}, University: ${data.universityName}`);
      console.log(`Amount: ${data.invoiceAmount}, Due: ${data.dueDate}`);
      return true; // Simulate success
    }

    try {
      const emailContent = {
        to: data.to,
        from: 'noreply@dunyaconsultants.com', // Replace with your verified sender
        subject: `Payment Reminder - Invoice #${data.invoiceId}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background-color: #1e3a8a; color: white; padding: 20px; text-align: center;">
              <h1>Dunya Consultants</h1>
              <h2>Payment Reminder</h2>
            </div>
            <div style="padding: 20px; background-color: #f9fafb;">
              <p>Dear Finance Team,</p>
              <p>This is a reminder that the following payment is due:</p>
              
              <div style="background-color: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3>Invoice Details</h3>
                <p><strong>Invoice ID:</strong> #${data.invoiceId}</p>
                <p><strong>Student:</strong> ${data.studentName}</p>
                <p><strong>University:</strong> ${data.universityName}</p>
                <p><strong>Amount:</strong> ${data.invoiceAmount}</p>
                <p><strong>Due Date:</strong> ${data.dueDate}</p>
              </div>
              
              <p>Please process this payment at your earliest convenience.</p>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                <p style="color: #6b7280; font-size: 14px;">
                  This is an automated reminder from Dunya Consultants Study Visa Accounting System.
                </p>
              </div>
            </div>
          </div>
        `,
      };

      await this.mailService!.send(emailContent);
      return true;
    } catch (error) {
      console.error('Failed to send payment reminder email:', error);
      return false;
    }
  }

  // Send payment confirmation email
  async sendPaymentConfirmation(data: {
    to: string;
    studentName: string;
    universityName: string;
    paymentAmount: string;
    paymentDate: string;
    paymentId: number;
  }): Promise<boolean> {
    if (!this.isAvailable()) {
      console.log(`[EMAIL SIMULATION] Payment confirmation would be sent to: ${data.to}`);
      console.log(`Subject: Payment Confirmed - Payment #${data.paymentId}`);
      console.log(`Student: ${data.studentName}, University: ${data.universityName}`);
      console.log(`Amount: ${data.paymentAmount}, Date: ${data.paymentDate}`);
      return true; // Simulate success
    }

    try {
      const emailContent = {
        to: data.to,
        from: 'noreply@dunyaconsultants.com', // Replace with your verified sender
        subject: `Payment Confirmed - Payment #${data.paymentId}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background-color: #059669; color: white; padding: 20px; text-align: center;">
              <h1>Dunya Consultants</h1>
              <h2>Payment Confirmation</h2>
            </div>
            <div style="padding: 20px; background-color: #f9fafb;">
              <p>Dear Finance Team,</p>
              <p>We are pleased to confirm that the following payment has been successfully processed:</p>
              
              <div style="background-color: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3>Payment Details</h3>
                <p><strong>Payment ID:</strong> #${data.paymentId}</p>
                <p><strong>Student:</strong> ${data.studentName}</p>
                <p><strong>University:</strong> ${data.universityName}</p>
                <p><strong>Amount:</strong> ${data.paymentAmount}</p>
                <p><strong>Payment Date:</strong> ${data.paymentDate}</p>
                <p><strong>Status:</strong> <span style="color: #059669; font-weight: bold;">Confirmed</span></p>
              </div>
              
              <p>The payment has been recorded in the system and commission calculations have been updated accordingly.</p>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                <p style="color: #6b7280; font-size: 14px;">
                  This is an automated confirmation from Dunya Consultants Study Visa Accounting System.
                </p>
              </div>
            </div>
          </div>
        `,
      };

      await this.mailService!.send(emailContent);
      return true;
    } catch (error) {
      console.error('Failed to send payment confirmation email:', error);
      return false;
    }
  }

  // Send invoice overdue notification
  async sendOverdueNotification(data: {
    to: string;
    studentName: string;
    universityName: string;
    invoiceAmount: string;
    daysPastDue: number;
    invoiceId: number;
  }): Promise<boolean> {
    if (!this.isAvailable()) {
      console.log(`[EMAIL SIMULATION] Overdue notification would be sent to: ${data.to}`);
      console.log(`Subject: URGENT: Payment Overdue - Invoice #${data.invoiceId}`);
      console.log(`Student: ${data.studentName}, Days past due: ${data.daysPastDue}`);
      return true; // Simulate success
    }

    try {
      const emailContent = {
        to: data.to,
        from: 'noreply@dunyaconsultants.com', // Replace with your verified sender
        subject: `URGENT: Payment Overdue - Invoice #${data.invoiceId}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background-color: #dc2626; color: white; padding: 20px; text-align: center;">
              <h1>Dunya Consultants</h1>
              <h2>⚠️ OVERDUE PAYMENT NOTICE</h2>
            </div>
            <div style="padding: 20px; background-color: #f9fafb;">
              <p>Dear Finance Team,</p>
              <p><strong>URGENT:</strong> The following payment is now <strong>${data.daysPastDue} days overdue</strong>:</p>
              
              <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #dc2626;">Overdue Invoice Details</h3>
                <p><strong>Invoice ID:</strong> #${data.invoiceId}</p>
                <p><strong>Student:</strong> ${data.studentName}</p>
                <p><strong>University:</strong> ${data.universityName}</p>
                <p><strong>Amount:</strong> ${data.invoiceAmount}</p>
                <p><strong>Days Past Due:</strong> <span style="color: #dc2626; font-weight: bold;">${data.daysPastDue} days</span></p>
              </div>
              
              <p>Please prioritize this payment to avoid further delays and maintain good relationships with the university.</p>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                <p style="color: #6b7280; font-size: 14px;">
                  This is an automated urgent notice from Dunya Consultants Study Visa Accounting System.
                </p>
              </div>
            </div>
          </div>
        `,
      };

      await this.mailService!.send(emailContent);
      return true;
    } catch (error) {
      console.error('Failed to send overdue notification email:', error);
      return false;
    }
  }
}

// Export singleton instance
export const emailService = new EmailService();