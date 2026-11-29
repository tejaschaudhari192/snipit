import User from "@/models/User.js";
import bcrypt from "bcryptjs";
import nodeCrypto from "crypto";
import type EmailService from "./email.service.js";
import configurations from "@/config/configurations.js";
import { OAuth2Client } from "google-auth-library";
import type { RegisterUserData, LoginCredentials } from "@/types/index.js";

class AuthService {
	private googleClient: OAuth2Client;

	constructor(private readonly emailService: EmailService) {
		this.googleClient = new OAuth2Client(configurations.google_client_id);
	}

	async registerUser(userData: RegisterUserData) {
		const { username, email, password } = userData;
		const userExists = await User.findOne({ email });
		if (userExists) throw new Error("USER_ALREADY_EXISTS");

		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(password, salt);

		return await User.create({
			username,
			email,
			password: hashedPassword,
		});
	}

	async loginUser(credentials: LoginCredentials) {
		const { email, password } = credentials;
		const trimmed = email.trim();
		const user = await User.findOne({
			$or: [{ email: trimmed.toLowerCase() }, { username: trimmed }],
		});
		if (user && (await bcrypt.compare(password, user.password as string))) {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const { password: _, ...userWithoutPassword } = user.toObject();
			return userWithoutPassword;
		}
		throw new Error("INVALID_CREDENTIALS");
	}

	async forgotPassword(email: string) {
		const user = await User.findOne({ email });
		if (!user) throw new Error("USER_NOT_FOUND");

		const resetToken = nodeCrypto.randomBytes(20).toString("hex");
		user.resetPasswordToken = nodeCrypto
			.createHash("sha256")
			.update(resetToken)
			.digest("hex");
		user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);

		await user.save();

		const frontendUrl = configurations.domain;
		const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

		try {
			await this.emailService.sendPasswordResetEmail(
				user.email,
				resetUrl,
			);
		} catch (err) {
			user.resetPasswordToken = undefined;
			user.resetPasswordExpires = undefined;
			await user.save();
			throw new Error("EMAIL_COULD_NOT_BE_SENT", { cause: err });
		}
	}

	async resetPassword(token: string, password: string) {
		const resetPasswordToken = nodeCrypto
			.createHash("sha256")
			.update(token)
			.digest("hex");

		const user = await User.findOne({
			resetPasswordToken,
			resetPasswordExpires: { $gt: Date.now() },
		});

		if (!user) throw new Error("INVALID_TOKEN");

		const salt = await bcrypt.genSalt(10);
		user.password = await bcrypt.hash(password, salt);
		user.resetPasswordToken = undefined;
		user.resetPasswordExpires = undefined;

		return await user.save();
	}

	async googleLogin(idToken: string) {
		const ticket = await this.googleClient.verifyIdToken({
			idToken,
			audience: configurations.google_client_id as string,
		});

		const payload = ticket.getPayload();
		if (!payload) throw new Error("INVALID_ID_TOKEN");

		const { sub: googleId, email, name, picture } = payload;
		if (!email) throw new Error("EMAIL_NOT_PROVIDED");

		let user = await User.findOne({ $or: [{ googleId }, { email }] });

		if (!user) {
			let username =
				name?.replace(/\s+/g, "").toLowerCase() || email.split("@")[0];
			const existingUsername = await User.findOne({ username });
			if (existingUsername) {
				username = `${username}${Math.floor(Math.random() * 1000)}`;
			}
			user = await User.create({
				username,
				email,
				googleId,
				avatar: picture,
			});
		} else {
			let updated = false;
			if (!user.googleId) {
				user.googleId = googleId;
				updated = true;
			}
			if (!user.avatar && picture) {
				user.avatar = picture;
				updated = true;
			}
			if (updated) {
				await user.save();
			}
		}

		return user;
	}

	async githubLogin(code: string) {
		if (
			!configurations.github_client_id ||
			!configurations.github_client_secret
		) {
			throw new Error("GITHUB_AUTH_NOT_CONFIGURED");
		}

		// Exchange code for GitHub access token
		const tokenResponse = await fetch(
			"https://github.com/login/oauth/access_token",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Accept: "application/json",
				},
				body: JSON.stringify({
					client_id: configurations.github_client_id,
					client_secret: configurations.github_client_secret,
					code,
				}),
			},
		);

		const tokenData = (await tokenResponse.json()) as {
			access_token?: string;
			error?: string;
			error_description?: string;
		};

		if (!tokenData.access_token) {
			throw new Error(
				tokenData.error_description || "GITHUB_AUTH_FAILED",
			);
		}

		// Fetch user details from GitHub
		const userResponse = await fetch("https://api.github.com/user", {
			headers: {
				Authorization: `Bearer ${tokenData.access_token}`,
				"User-Agent": "Snipit-App",
			},
		});

		if (!userResponse.ok) {
			throw new Error("FAILED_TO_FETCH_GITHUB_USER");
		}

		const githubUser = (await userResponse.json()) as {
			id: number;
			login: string;
			name?: string;
			email?: string;
			avatar_url?: string;
		};

		const githubId = String(githubUser.id);
		let email = githubUser.email;

		// If email is private in GitHub profile, fetch user primary email
		if (!email) {
			const emailsResponse = await fetch(
				"https://api.github.com/user/emails",
				{
					headers: {
						Authorization: `Bearer ${tokenData.access_token}`,
						"User-Agent": "Snipit-App",
					},
				},
			);
			if (emailsResponse.ok) {
				const emails = (await emailsResponse.json()) as Array<{
					email: string;
					primary: boolean;
					verified: boolean;
				}>;
				const primaryEmail =
					emails.find((e) => e.primary && e.verified) || emails[0];
				if (primaryEmail) {
					email = primaryEmail.email;
				}
			}
		}

		if (!email) {
			throw new Error("EMAIL_NOT_PROVIDED");
		}

		let user = await User.findOne({ $or: [{ githubId }, { email }] });

		if (!user) {
			let username =
				githubUser.login.toLowerCase().replace(/[^a-z0-9_-]/g, "") ||
				email.split("@")[0];
			const existingUsername = await User.findOne({ username });
			if (existingUsername) {
				username = `${username}${Math.floor(Math.random() * 1000)}`;
			}
			user = await User.create({
				username,
				email,
				githubId,
				avatar: githubUser.avatar_url,
			});
		} else {
			let updated = false;
			if (!user.githubId) {
				user.githubId = githubId;
				updated = true;
			}
			if (!user.avatar && githubUser.avatar_url) {
				user.avatar = githubUser.avatar_url;
				updated = true;
			}
			if (updated) {
				await user.save();
			}
		}

		return user;
	}

	async updateUserProfile(
		userId: string,
		data: {
			username?: string;
			avatar?: string;
			idTheme?: "indian" | "tech" | "english" | "all";
		},
	) {
		const user = await User.findById(userId);
		if (!user) throw new Error("USER_NOT_FOUND");

		if (data.username) {
			const existing = await User.findOne({
				username: data.username,
				_id: { $ne: userId },
			});
			if (existing) throw new Error("USERNAME_ALREADY_EXISTS");
			user.username = data.username;
		}

		if (data.avatar !== undefined) {
			user.avatar = data.avatar;
		}

		if (data.idTheme !== undefined) {
			user.idTheme = data.idTheme;
		}

		await user.save();
		return user;
	}
}

export default AuthService;
