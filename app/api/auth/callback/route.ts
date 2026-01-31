import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUser, createUser, updateUserToken } from '@/lib/db';
import { Octokit } from '@octokit/rest';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.redirect(new URL('/?error=no_code', request.url));
  }

  try {
    // Exchange code for access token
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenData.access_token) {
      throw new Error('No access token received');
    }

    // Get user info from GitHub
    const octokit = new Octokit({ auth: tokenData.access_token });
    const { data: githubUser } = await octokit.users.getAuthenticated();

    // Check if user exists in DB
    let user = getUser(githubUser.id.toString());

    if (user) {
      // Update token
      updateUserToken(githubUser.id.toString(), tokenData.access_token);
      user = getUser(githubUser.id.toString())!;
    } else {
      // Create new user
      user = createUser({
        github_id: githubUser.id.toString(),
        username: githubUser.login,
        access_token: tokenData.access_token,
        avatar_url: githubUser.avatar_url,
      });
    }

    // Set session
    const session = await getSession();
    session.userId = user.id;
    session.githubId = user.github_id;
    session.username = user.username;
    session.avatarUrl = user.avatar_url || undefined;
    session.accessToken = user.access_token;
    session.isLoggedIn = true;
    await session.save();

    return NextResponse.redirect(new URL('/dashboard', request.url));
  } catch (error) {
    console.error('OAuth error:', error);
    return NextResponse.redirect(new URL('/?error=auth_failed', request.url));
  }
}
