import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import {
	Card,
	CardHeader,
	CardDescription,
	CardTitle,
	CardAction,
	CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface MetricCardProps {
	title: string;
	value: string | number;
	subtitle?: string;
	icon: LucideIcon;
	trend?: {
		label: string;
		isPositive?: boolean;
	};
	badge?: {
		text: string;
		variant: "default" | "success" | "warning" | "destructive" | "info";
	};
	onClick?: () => void;
	className?: string;
	progressValue?: number;
	progressColor?: string;
}

const BADGE_DOT_COLORS = {
	default: "bg-muted-foreground",
	success: "bg-emerald-500",
	warning: "bg-amber-500",
	destructive: "bg-rose-500",
	info: "bg-blue-500",
};

export function MetricCard({
	title,
	value,
	subtitle,
	icon: Icon,
	trend,
	badge,
	onClick,
	className,
	progressValue,
}: MetricCardProps) {
	return (
		<Card
			onClick={onClick}
			className={cn(
				"gap-3 py-4 transition-colors",
				onClick && "cursor-pointer hover:bg-accent/40",
				className,
			)}
		>
			<CardHeader className="px-5 pb-0">
				<CardDescription className="text-xs font-medium">
					{title}
				</CardDescription>
				<CardTitle className="text-2xl font-semibold tabular-nums tracking-tight">
					{value}
				</CardTitle>
				<CardAction>
					{badge ? (
						<Badge
							variant="outline"
							className="gap-1.5 font-normal"
						>
							<span
								className={cn(
									"h-1.5 w-1.5 rounded-full",
									BADGE_DOT_COLORS[badge.variant],
								)}
							/>
							{badge.text}
						</Badge>
					) : (
						<div className="flex h-8 w-8 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground">
							<Icon className="h-4 w-4" />
						</div>
					)}
				</CardAction>
			</CardHeader>

			{(subtitle || trend || typeof progressValue === "number") && (
				<CardFooter className="flex-col items-start gap-2 px-5 pt-0 text-xs text-muted-foreground">
					{typeof progressValue === "number" && (
						<Progress
							value={progressValue}
							className="h-1.5 w-full"
						/>
					)}
					<div className="flex w-full items-center justify-between gap-2">
						{subtitle && (
							<span className="truncate">{subtitle}</span>
						)}
						{trend && (
							<span
								className={cn(
									"font-medium tabular-nums shrink-0",
									trend.isPositive
										? "text-emerald-600 dark:text-emerald-400"
										: "text-rose-600 dark:text-rose-400",
								)}
							>
								{trend.label}
							</span>
						)}
					</div>
				</CardFooter>
			)}
		</Card>
	);
}
