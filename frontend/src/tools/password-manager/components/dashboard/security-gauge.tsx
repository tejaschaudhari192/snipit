import { cn } from "cn";
import { useTranslation } from "react-i18next";
import { ShieldCheck, ShieldAlert, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface SecurityGaugeProps {
	score: number; // 0 - 100
	status: "excellent" | "good" | "warning" | "critical";
	totalEvaluated: number;
	className?: string;
}

export function SecurityGauge({
	score,
	status,
	totalEvaluated,
	className,
}: SecurityGaugeProps) {
	const { t } = useTranslation();

	const safeScore = Number.isFinite(score)
		? Math.max(0, Math.min(100, Math.round(score)))
		: 0;
	const size = 128;
	const strokeWidth = 10;
	const radius = (size - strokeWidth) / 2;
	const circumference = 2 * Math.PI * radius;
	const strokeDashoffset = circumference - (safeScore / 100) * circumference;

	const getStatusConfig = () => {
		switch (status) {
			case "excellent":
				return {
					color: "text-emerald-600 dark:text-emerald-400",
					strokeColor: "#10b981",
					dotColor: "bg-emerald-500",
					label: t(
						"tools.password_manager.dashboard_view.gauge.excellent_label",
					),
					desc: t(
						"tools.password_manager.dashboard_view.gauge.excellent_desc",
					),
					icon: ShieldCheck,
				};
			case "good":
				return {
					color: "text-blue-600 dark:text-blue-400",
					strokeColor: "#3b82f6",
					dotColor: "bg-blue-500",
					label: t(
						"tools.password_manager.dashboard_view.gauge.good_label",
					),
					desc: t(
						"tools.password_manager.dashboard_view.gauge.good_desc",
					),
					icon: ShieldCheck,
				};
			case "warning":
				return {
					color: "text-amber-600 dark:text-amber-400",
					strokeColor: "#f59e0b",
					dotColor: "bg-amber-500",
					label: t(
						"tools.password_manager.dashboard_view.gauge.warning_label",
					),
					desc: t(
						"tools.password_manager.dashboard_view.gauge.warning_desc",
					),
					icon: AlertTriangle,
				};
			case "critical":
			default:
				return {
					color: "text-rose-600 dark:text-rose-400",
					strokeColor: "#f43f5e",
					dotColor: "bg-rose-500",
					label: t(
						"tools.password_manager.dashboard_view.gauge.critical_label",
					),
					desc: t(
						"tools.password_manager.dashboard_view.gauge.critical_desc",
					),
					icon: ShieldAlert,
				};
		}
	};

	const config = getStatusConfig();
	const StatusIcon = config.icon;

	return (
		<div
			className={cn(
				"flex flex-col sm:flex-row items-center gap-6",
				className,
			)}
		>
			{/* Circular Gauge */}
			<div className="relative flex items-center justify-center shrink-0">
				<svg
					width={size}
					height={size}
					className="-rotate-90 transform"
				>
					<circle
						cx={size / 2}
						cy={size / 2}
						r={radius}
						fill="transparent"
						stroke="currentColor"
						strokeWidth={strokeWidth}
						className="text-muted/40"
					/>
					<circle
						cx={size / 2}
						cy={size / 2}
						r={radius}
						fill="transparent"
						stroke={config.strokeColor}
						strokeWidth={strokeWidth}
						strokeDasharray={circumference}
						strokeDashoffset={strokeDashoffset}
						strokeLinecap="round"
						className="transition-all duration-700 ease-out"
					/>
				</svg>
				<div className="absolute inset-0 flex flex-col items-center justify-center">
					<span className="text-3xl font-bold tabular-nums tracking-tight text-foreground">
						{safeScore}
					</span>
					<span className="text-[11px] font-medium text-muted-foreground">
						/ 100
					</span>
				</div>
			</div>

			{/* Status & Progress */}
			<div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
				<div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
					<Badge variant="outline" className="gap-1.5 font-medium">
						<span
							className={cn(
								"h-1.5 w-1.5 rounded-full",
								config.dotColor,
							)}
						/>
						<StatusIcon
							className={cn("w-3.5 h-3.5", config.color)}
						/>
						<span>{config.label}</span>
					</Badge>
					<span className="text-xs text-muted-foreground tabular-nums">
						{t(
							"tools.password_manager.dashboard_view.gauge.passwords_audited",
							{ count: totalEvaluated },
						)}
					</span>
				</div>

				<p className="text-xs text-muted-foreground leading-relaxed">
					{config.desc}
				</p>

				<Progress value={safeScore} className="h-1.5 w-full" />
			</div>
		</div>
	);
}
