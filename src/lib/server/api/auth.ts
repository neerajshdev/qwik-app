'use server'

import { server$ } from "@builder.io/qwik-city";
import { UserDTO } from "../model";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../db/prisma";

const oauthClient = new OAuth2Client({
  clientId: import.meta.env.GOOGLE_CLIENT_ID,
});

export const googleSignIn = server$(async (idToken: string) => {

  if (!idToken) {
    throw new Error('ID token required');
  }

  // Verify token
  const ticket = await oauthClient.verifyIdToken({
    idToken,
    audience: import.meta.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  if (!payload?.email_verified) {
    throw new Error('Email not verified by Google');
  }

  if (!payload.email) {
    throw new Error('Email missing in token');
  }

  // Find or create user
  let user = await prisma.user.findUnique({
    where: { email: payload.email },
    include: { externalLogins: true },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: payload.email,
        firstName: payload.given_name ?? '',
        lastName: payload.family_name ?? '',
        image: payload.picture ?? '',
        externalLogins: {
          create: {
            provider: 'google',
            providerUserId: payload.sub ?? '',
          },
        },
      },
      include: { externalLogins: true },
    });
  }

  if (!user) {
    throw new Error('Failed to create or retrieve user');
  }

  // Create session
  const session = await prisma.sessions.create({
    data: {
      userId: user.id,
      token: crypto.randomUUID(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  this.cookie.set('session', session.token, {
     httpOnly: true,
    secure: import.meta.env.MODE === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // seconds
    path: '/', 
  })

  return { success: true, message: 'Login successful' };
});

const client = new OAuth2Client({
    client_id: process.env.GOOGLE_CLIENT_ID
})




export async function getUserDtoFromSession(sessionToken: string): Promise<UserDTO | null> {
	const session = await prisma.sessions.findUnique({
		where: { token: sessionToken },
		include: { user: true }
	});

	// No session or no user
	if (!session?.user) return null;

	// Session expired
	if (session.expiresAt < new Date()) return null;
	const u = session.user;

	return {
		id: u.id,
		firstName: u.firstName,
		lastName: u.lastName,
		email: u.email,
		createdAt: u.createdAt,
		image: u.image,
		isEmailConfirmed: u.isEmailConfirmed
	};
}



