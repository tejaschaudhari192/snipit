import type { PasswordItem } from "../types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Detects login items where an email address is stored in `username`
 * instead of `metadata.email`.
 */
export function detectFieldIssues(items: PasswordItem[]): PasswordItem[] {
	return items.filter((item) => {
		if (item.itemType && item.itemType !== "login") return false;
		if (!item.username) return false;

		if (EMAIL_REGEX.test(item.username)) {
			const existingEmail = item.metadata?.email;
			if (!existingEmail || existingEmail !== item.username) {
				return true;
			}
		}
		return false;
	});
}

/**
 * Groups items that share the same type, title, url, username, and email.
 */
export function detectDuplicateGroups(items: PasswordItem[]): PasswordItem[][] {
	const groups = new Map<string, PasswordItem[]>();

	items.forEach((item) => {
		const type = item.itemType || "login";
		const title = (item.title || "").toLowerCase().trim();
		const url = (
			item.url ||
			item.metadata?.url ||
			item.metadata?.website ||
			""
		)
			.toLowerCase()
			.trim();
		const username = (item.username || item.metadata?.username || "")
			.toLowerCase()
			.trim();
		const email = (item.metadata?.email || "").toLowerCase().trim();

		const key = `${type}||${title}||${url}||${username}||${email}`;
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key)!.push(item);
	});

	return Array.from(groups.values()).filter((g) => g.length > 1);
}
