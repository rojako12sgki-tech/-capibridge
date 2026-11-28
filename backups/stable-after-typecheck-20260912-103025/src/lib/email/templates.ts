export function renderVerificationEmail(verificationUrl: string): string {
  return `
    <p>Verify your email for Capibridge:</p>
    <a href="${verificationUrl}">Verify Email</a>
  `;
}

export function renderResetPasswordEmail(resetUrl: string): string {
  return `
    <p>Reset your password for Capibridge:</p>
    <a href="${resetUrl}">Reset Password</a>
  `;
}
