import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { PrismaClient } from "@prisma/client";
import { Resend } from "resend";

type AfterSignUpContext = {
  user: {
    id: string;
    name?: string | null;
    image?: string | null;
  };
  account: {
    providerId: string;
  };
};

const prisma = new PrismaClient();

// Remove this line:
// const resend = new Resend(process.env.RESEND_API_KEY);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: ["http://localhost:3000", "http://127.0.0.1:3000"],

  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
    cookieName: "better-auth-session",
    crossSubDomainCookies: {
      enabled: false,
    },
    disableCSRFCheck: process.env.NODE_ENV === "development",
  },

  user: {
    modelName: "User",
    fields: {
      email: "email",
      emailVerified: "emailVerified",
      name: "name",
      image: "image",
    },
    additionalFields: {
      password: {
        type: "string",
        required: false,
        returned: false,
      },
      firstName: {
        type: "string",
        required: false,
        input: true,
      },
      lastName: {
        type: "string",
        required: false,
        input: true,
      },
      role: {
        type: "string",
        defaultValue: "USER",
        required: false,
      },
      profileImage: {
        type: "string",
        required: false,
      },
      phoneNumber: {
        type: "string",
        required: false,
        input: true,
        fieldName: "phone_number",
      },
      kyc: {
        type: "string",
        required: false,
      },
    },
  },

  account: {
    modelName: "Account",
    accountLinking: {
      enabled: true,
      trustedProviders: ["google", "facebook"],
    },
    fields: {
      accountId: "providerAccountId",
      providerId: "provider",
      userId: "userId",
      accessToken: "access_token",
      refreshToken: "refresh_token",
      expiresAt: "expires_at",
      idToken: "id_token",
    },
    additionalFields: {
      type: {
        type: "string",
        required: false,
      },
    },
  },

  session: {
    modelName: "Session",
    fields: {
      sessionToken: "sessionToken",
      token: "sessionToken",
      userId: "userId",
      expiresAt: "expires",
    },
    additionalFields: {
      ipAddress: {
        type: "string",
        required: false,
      },
      userAgent: {
        type: "string",
        required: false,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    async sendResetPassword({ user, url }) {
      // Initialize Resend only when needed
      const resend = new Resend(process.env.RESEND_API_KEY);

      try {
        await resend.emails.send({
          from: "Nyumbani <no-reply@nyumbani.com>",
          to: user.email,
          subject: "Reset Your Password",
          html: `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
              </head>
              <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h2 style="color: #2563eb;">Reset Your Password</h2>
                  <p>Hi ${user.name || "there"},</p>
                  <p>We received a request to reset your password. Click the button below to create a new password:</p>
                  <div style="margin: 30px 0;">
                    <a href="${url}" 
                       style="background-color: #2563eb; 
                              color: white; 
                              padding: 12px 24px; 
                              text-decoration: none; 
                              border-radius: 6px; 
                              display: inline-block;">
                      Reset Password
                    </a>
                  </div>
                  <p style="color: #666; font-size: 14px;">
                    Or copy and paste this link into your browser:<br>
                    <a href="${url}" style="color: #2563eb;">${url}</a>
                  </p>
                  <p style="color: #666; font-size: 14px;">
                    This link will expire in 1 hour for security reasons.
                  </p>
                  <p style="color: #666; font-size: 14px;">
                    If you didn't request this password reset, you can safely ignore this email.
                  </p>
                  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                  <p style="color: #999; font-size: 12px;">
                    This is an automated email, please do not reply.
                  </p>
                </div>
              </body>
            </html>
          `,
        });
      } catch (error) {
        console.error("Failed to send reset email:", error);
        throw new Error("Failed to send reset email");
      }
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      autoLinkAccounts: true,
    },
    facebook: {
      clientId: process.env.FACEBOOK_CLIENT_ID!,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
      scope: ["public_profile", "email"],
      autoLinkAccounts: true,
    },
  },

  callbacks: {
    async afterSignUp({ user, account }: AfterSignUpContext) {
      if (account.providerId !== "credential" && user.name) {
        const names = user.name.split(" ");
        await prisma.user.update({
          where: { id: user.id },
          data: {
            firstName: names[0] || "",
            lastName: names.slice(1).join(" ") || "",
            profileImage: user.image || null,
          },
        });
      }
    },
    async session({
      session,
      user,
    }: {
      session: any;
      user: any & {
        role: string;
        firstName?: string | null;
        lastName?: string | null;
        phoneNumber?: string | null;
      };
    }) {
      return {
        ...session,
        user: {
          ...session.user,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumber,
        },
      };
    },
  },
});
