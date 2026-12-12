import * as React from "react";
import { cn } from "cn";
import { CopyButton } from "@/components/ui/shadcn-io/copy-button";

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
}: Omit<React.ComponentProps<typeof CopyButton>, "content"> & {
	value: string;
}) {
	return (
		<CopyButton
			content={value}
			variant="ghost"
			size="sm"
			className={cn(
				"h-7 w-7 p-0 text-muted-foreground hover:text-foreground",
				className,
			)}
			{...props}
		/>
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
