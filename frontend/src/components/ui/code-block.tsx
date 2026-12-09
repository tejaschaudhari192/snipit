import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export function CodeBlock({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="code-block"
			className={cn(
				"relative overflow-hidden rounded-xl border border-border bg-muted/30 text-foreground",
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
}

export function CodeBlockHeader({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="code-block-header"
			className={cn(
				"flex items-center justify-between gap-2 border-b border-border bg-muted/50 px-3.5 py-2",
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
}

export function CodeBlockTitle({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="code-block-title"
			className={cn(
				"flex items-center gap-2 text-xs font-medium text-muted-foreground",
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
}

export function CodeBlockActions({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="code-block-actions"
			className={cn("flex items-center gap-1", className)}
			{...props}
		>
			{children}
		</div>
	);
}

export function CodeBlockCopyButton({
	value,
	className,
	...props
}: React.ComponentProps<typeof Button> & { value: string }) {
	const [copied, setCopied] = React.useState(false);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(value);
			setCopied(true);
			setTimeout(() => setCopied(false), 1800);
		} catch {
			// ignore clipboard errors
		}
	};

	return (
		<Button
			type="button"
			variant="ghost"
			size="icon-xs"
			onClick={handleCopy}
			className={cn(
				"h-7 w-7 text-muted-foreground hover:text-foreground",
				className,
			)}
			aria-label="Copy code"
			{...props}
		>
			{copied ? (
				<Check className="h-3.5 w-3.5 text-emerald-500" />
			) : (
				<Copy className="h-3.5 w-3.5" />
			)}
		</Button>
	);
}

export function CodeBlockContent({
	className,
	children,
	...props
}: React.HTMLAttributes<HTMLPreElement>) {
	return (
		<pre
			data-slot="code-block-content"
			className={cn(
				"overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-foreground whitespace-pre-wrap break-words",
				className,
			)}
			{...props}
		>
			<code>{children}</code>
		</pre>
	);
}
