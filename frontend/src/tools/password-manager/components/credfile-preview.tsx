import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FileCode, Loader2 } from "lucide-react";
import {
	CodeBlock,
	CodeBlockHeader,
	CodeBlockTitle,
	CodeBlockActions,
	CodeBlockCopyButton,
	CodeBlockContent,
} from "@/components/ui/code-block";
import { toast } from "@/components/ui/toast";
import type { ItemAttachment } from "../types";
import { downloadAndDecryptVaultAttachment } from "../services/attachment-storage.service";

const TEXT_EXTENSIONS = [
	".env",
	".json",
	".pem",
	".key",
	".pub",
	".yaml",
	".yml",
	".toml",
	".ini",
	".conf",
	".txt",
	".crt",
];

function isTextCredFile(fileName: string, mimeType?: string): boolean {
	if (
		mimeType &&
		(mimeType.startsWith("text/") || mimeType === "application/json")
	) {
		return true;
	}
	const lower = fileName.toLowerCase();
	return TEXT_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

interface CredFilePreviewProps {
	attachment: ItemAttachment;
}

export function CredFilePreview({ attachment }: CredFilePreviewProps) {
	const { t } = useTranslation();
	const [content, setContent] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(false);

	const isText = isTextCredFile(attachment.fileName, attachment.mimeType);

	useEffect(() => {
		if (!isText) return;
		let cancelled = false;

		const load = async () => {
			setIsLoading(true);
			try {
				const blob =
					await downloadAndDecryptVaultAttachment(attachment);
				const text = await blob.text();
				if (!cancelled) {
					setContent(text);
				}
			} catch {
				if (!cancelled) {
					toast.add({
						title: t(
							"tools.password_manager.failed_to_decrypt_file",
						),
						type: "error",
					});
				}
			} finally {
				if (!cancelled) {
					setIsLoading(false);
				}
			}
		};

		void load();
		return () => {
			cancelled = true;
		};
	}, [
		isText,
		attachment.id,
		attachment.storagePath,
		attachment.encKey,
		attachment.mimeType,
		t,
	]);

	if (!isText) {
		return null;
	}

	if (isLoading) {
		return (
			<div className="flex items-center gap-2 text-xs text-muted-foreground py-3">
				<Loader2 className="h-3.5 w-3.5 animate-spin" />
				<span>{attachment.fileName}</span>
			</div>
		);
	}

	if (content === null) {
		return null;
	}

	return (
		<CodeBlock>
			<CodeBlockHeader>
				<CodeBlockTitle>
					<FileCode className="h-3.5 w-3.5" />
					<span>{attachment.fileName}</span>
				</CodeBlockTitle>
				<CodeBlockActions>
					<CodeBlockCopyButton value={content} />
				</CodeBlockActions>
			</CodeBlockHeader>
			<CodeBlockContent className="max-h-72 overflow-y-auto">
				{content}
			</CodeBlockContent>
		</CodeBlock>
	);
}
