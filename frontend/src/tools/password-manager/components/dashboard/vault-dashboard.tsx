import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	Shield,
	Key,
	CopyX,
	CreditCard,
	FileCode,
	Fingerprint,
	ShieldAlert,
	Plus,
	Layers,
	FileText,
	Menu,
	Clock,
	Sparkles,
	HardDrive,
	User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAppDispatch, useAppSelector } from "../../store";
import {
	selectVault,
	selectVaultLoading,
	setActiveFilter,
	handleNewItem,
	handleSelect,
	setSidebarDrawerOpen,
} from "../../store/password-slice";
import { analyzeVaultSecurity } from "../../utils/security-audit";
import {
	detectDuplicateGroups,
	detectFieldIssues,
} from "../../utils/vault-hygiene";
import { MetricCard } from "./metric-card";
import { SecurityGauge } from "./security-gauge";
import { VulnerabilityList, type VulnerabilityTab } from "./vulnerability-list";
import type { PasswordItem } from "../../types";
import { FindDuplicatesWizard } from "../find-duplicates-wizard";
import { FieldCleanerWizard } from "../field-cleaner-wizard";
import { DashboardSkeleton } from "../skeletons";

interface VaultDashboardProps {
	onNewItem?: () => void;
	onImport?: () => void;
}

export default function VaultDashboard({ onNewItem }: VaultDashboardProps) {
	const { t } = useTranslation();
	const isMobile = useIsMobile();
	const dispatch = useAppDispatch();
	const vault = useAppSelector(selectVault);
	const isLoading = useAppSelector(selectVaultLoading);
	const items = useMemo(() => vault?.items || [], [vault?.items]);

	const [isDuplicateWizardOpen, setIsDuplicateWizardOpen] = useState(false);
	const [isFieldCleanerOpen, setIsFieldCleanerOpen] = useState(false);
	const [vulnTab, setVulnTab] = useState<VulnerabilityTab>("all");

	const report = useMemo(() => analyzeVaultSecurity(items), [items]);
	const duplicateGroups = useMemo(
		() => detectDuplicateGroups(items),
		[items],
	);
	const duplicateItems = useMemo(
		() => duplicateGroups.flat(),
		[duplicateGroups],
	);
	const fieldIssues = useMemo(() => detectFieldIssues(items), [items]);

	if (isLoading && items.length === 0) {
		return <DashboardSkeleton />;
	}

	const handleOpenItem = (item: PasswordItem) => {
		dispatch(handleSelect(item));
	};

	const handleFilterTo = (filterId: string) => {
		dispatch(setActiveFilter(filterId));
	};

	const categories = [
		{
			id: "login",
			label: t("tools.password_manager.dashboard_view.logins"),
			count: report.loginsCount,
			icon: Key,
		},
		{
			id: "card",
			label: t("tools.password_manager.dashboard_view.cards"),
			count: report.cardsCount,
			icon: CreditCard,
		},
		{
			id: "apikey",
			label: t("tools.password_manager.dashboard_view.api_keys"),
			count: report.apiKeysCount,
			icon: FileCode,
		},
		{
			id: "credfile",
			label: t("tools.password_manager.dashboard_view.cred_files"),
			count: report.credFilesCount,
			icon: HardDrive,
		},
		{
			id: "note",
			label: t("tools.password_manager.dashboard_view.secure_notes"),
			count: report.notesCount,
			icon: FileText,
		},
		{
			id: "identity",
			label: t("tools.password_manager.type_identity"),
			count: report.identitiesCount,
			icon: User,
		},
		{
			id: "passkey",
			label: t("tools.password_manager.dashboard_view.passkeys"),
			count: report.passkeysCount,
			icon: Fingerprint,
		},
	];

	return (
		<div className="flex-1 overflow-y-auto no-scrollbar bg-background">
			{/* Compact Header */}
			<div className="border-b px-6 py-4">
				<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-7xl mx-auto">
					<div className="flex items-center gap-3">
						{isMobile && (
							<Button
								variant="ghost"
								size="icon"
								onClick={() =>
									dispatch(setSidebarDrawerOpen(true))
								}
								className="h-9 w-9 -ml-2 text-muted-foreground hover:text-foreground shrink-0"
								aria-label="Open sidebar"
							>
								<Menu className="h-5 w-5" />
							</Button>
						)}
						<div>
							<h1 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
								{t(
									"tools.password_manager.dashboard_view.title",
								)}
							</h1>
							<p className="text-xs text-muted-foreground">
								{t(
									"tools.password_manager.dashboard_view.subtitle",
								)}
							</p>
						</div>
					</div>

					<div className="flex items-center gap-2 flex-wrap">
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => setIsFieldCleanerOpen(true)}
							className="h-8 text-xs gap-1.5"
						>
							<Sparkles className="w-3.5 h-3.5" />
							<span>
								{t("tools.password_manager.clean_fields")}
							</span>
						</Button>

						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => setIsDuplicateWizardOpen(true)}
							className="h-8 text-xs gap-1.5"
						>
							<CopyX className="w-3.5 h-3.5" />
							<span>
								{t(
									"tools.password_manager.dashboard_view.find_duplicates",
								)}
							</span>
						</Button>

						<Button
							type="button"
							size="sm"
							onClick={() => {
								if (onNewItem) onNewItem();
								else dispatch(handleNewItem());
							}}
							className="h-8 text-xs gap-1.5"
						>
							<Plus className="w-3.5 h-3.5" />
							<span>
								{t(
									"tools.password_manager.dashboard_view.new_entry",
								)}
							</span>
						</Button>
					</div>
				</div>
			</div>

			<div className="p-6 space-y-6 max-w-7xl mx-auto">
				{/* Top KPI Row */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
					<MetricCard
						title={t(
							"tools.password_manager.dashboard_view.total_assets",
						)}
						value={report.totalItems}
						subtitle={t(
							"tools.password_manager.dashboard_view.logins_cards",
							{
								logins: report.loginsCount,
								cards: report.cardsCount,
							},
						)}
						icon={Layers}
						badge={{
							text: t(
								"tools.password_manager.dashboard_view.active",
							),
							variant: "default",
						}}
						onClick={() => handleFilterTo("all")}
					/>

					<MetricCard
						title={t(
							"tools.password_manager.dashboard_view.weak_passwords",
						)}
						value={report.weakItems.length}
						subtitle={t(
							"tools.password_manager.dashboard_view.items_need_stronger",
							{ count: report.weakItems.length },
						)}
						icon={ShieldAlert}
						badge={{
							text:
								report.weakItems.length > 0
									? t(
											"tools.password_manager.dashboard_view.action",
										)
									: t(
											"tools.password_manager.dashboard_view.passed",
										),
							variant:
								report.weakItems.length > 0
									? "destructive"
									: "success",
						}}
						onClick={() => setVulnTab("weak")}
					/>

					<MetricCard
						title={t(
							"tools.password_manager.dashboard_view.reused_keys",
						)}
						value={report.reusedItems.length}
						subtitle={t(
							"tools.password_manager.dashboard_view.used_multiple_accounts",
						)}
						icon={CopyX}
						badge={{
							text:
								report.reusedItems.length > 0
									? t(
											"tools.password_manager.dashboard_view.warning",
										)
									: t(
											"tools.password_manager.dashboard_view.secure",
										),
							variant:
								report.reusedItems.length > 0
									? "warning"
									: "success",
						}}
						onClick={() => setVulnTab("reused")}
					/>

					<MetricCard
						title={t(
							"tools.password_manager.dashboard_view.badge_stale",
						)}
						value={report.staleItems.length}
						subtitle={t(
							"tools.password_manager.dashboard_view.gauge.passwords_audited",
							{ count: report.totalItems },
						)}
						icon={Clock}
						badge={{
							text:
								report.staleItems.length > 0
									? t(
											"tools.password_manager.dashboard_view.status_review",
										)
									: t(
											"tools.password_manager.dashboard_view.passed",
										),
							variant:
								report.staleItems.length > 0
									? "info"
									: "success",
						}}
						onClick={() => setVulnTab("stale")}
					/>
				</div>

				{/* Health & Breakdown Row */}
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
					<Card className="lg:col-span-2 flex flex-col">
						<CardHeader>
							<CardTitle className="text-base font-semibold flex items-center gap-2">
								<Shield className="w-4 h-4 text-primary" />
								{t(
									"tools.password_manager.dashboard_view.gauge.rating_title",
								)}
							</CardTitle>
							<CardDescription className="text-xs">
								{t(
									"tools.password_manager.dashboard_view.security_health",
								)}
							</CardDescription>
						</CardHeader>
						<CardContent className="flex-1 flex items-center">
							<SecurityGauge
								score={report.healthScore}
								status={report.healthStatus}
								totalEvaluated={report.totalItems}
								className="w-full"
							/>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="text-base font-semibold">
								{t("tools.password_manager.categories")}
							</CardTitle>
							<CardDescription className="text-xs">
								{t(
									"tools.password_manager.dashboard_view.logins_cards",
									{
										logins: report.loginsCount,
										cards: report.cardsCount,
									},
								)}
							</CardDescription>
						</CardHeader>
						<CardContent className="grid grid-cols-2 gap-x-4 gap-y-3">
							{categories.map((cat) => {
								const CatIcon = cat.icon;
								const pct =
									report.totalItems > 0
										? Math.round(
												(cat.count /
													report.totalItems) *
													100,
											)
										: 0;
								return (
									<button
										key={cat.id}
										type="button"
										onClick={() => handleFilterTo(cat.id)}
										className="w-full text-left space-y-1 group cursor-pointer"
									>
										<div className="flex items-center justify-between text-xs">
											<span className="flex items-center gap-2 text-muted-foreground group-hover:text-foreground transition-colors">
												<CatIcon className="w-3.5 h-3.5" />
												{cat.label}
											</span>
											<span className="font-medium tabular-nums text-foreground">
												{cat.count}
											</span>
										</div>
										<Progress
											value={pct}
											className="h-1.5"
										/>
									</button>
								);
							})}
						</CardContent>
					</Card>
				</div>

				{/* Vault Hygiene Overview */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<MetricCard
						title={t("tools.password_manager.find_duplicates")}
						value={duplicateGroups.length}
						subtitle={t(
							"tools.password_manager.find_duplicates_desc",
						)}
						icon={CopyX}
						badge={{
							text:
								duplicateGroups.length > 0
									? t(
											"tools.password_manager.dashboard_view.warning",
										)
									: t(
											"tools.password_manager.dashboard_view.passed",
										),
							variant:
								duplicateGroups.length > 0
									? "warning"
									: "success",
						}}
						onClick={() => setIsDuplicateWizardOpen(true)}
					/>

					<MetricCard
						title={t("tools.password_manager.clean_fields")}
						value={fieldIssues.length}
						subtitle={t(
							"tools.password_manager.clean_fields_desc",
							{
								defaultValue:
									"Move email addresses from username into dedicated email fields.",
							},
						)}
						icon={Sparkles}
						badge={{
							text:
								fieldIssues.length > 0
									? t(
											"tools.password_manager.dashboard_view.status_review",
										)
									: t(
											"tools.password_manager.dashboard_view.passed",
										),
							variant:
								fieldIssues.length > 0 ? "info" : "success",
						}}
						onClick={() => setIsFieldCleanerOpen(true)}
					/>
				</div>

				{/* Interactive Security Issues Table */}
				<VulnerabilityList
					weakItems={report.weakItems}
					reusedItems={report.reusedItems}
					staleItems={report.staleItems}
					duplicateItems={duplicateItems}
					fieldIssueItems={fieldIssues}
					onSelectItem={handleOpenItem}
					activeTab={vulnTab}
					onTabChange={setVulnTab}
				/>
			</div>

			<FindDuplicatesWizard
				isOpen={isDuplicateWizardOpen}
				onClose={() => setIsDuplicateWizardOpen(false)}
				items={items}
			/>

			<FieldCleanerWizard
				isOpen={isFieldCleanerOpen}
				onClose={() => setIsFieldCleanerOpen(false)}
				items={items}
			/>
		</div>
	);
}
