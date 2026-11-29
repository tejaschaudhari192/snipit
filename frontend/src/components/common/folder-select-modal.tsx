import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Folder, ChevronDown, Loader2, ArrowLeft } from "lucide-react";
import { cn } from "cn";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { FolderTreeList } from "@/components/common/folder-tree-list";
import { FolderForm } from "@/components/profile/folder-form";
import { useAuth } from "@/context/AuthContext";
import { useFolders } from "@/context/FolderContext";
import type { FolderData } from "@/types";

interface FolderSelectModalProps {
	folderId?: string | null;
	setFolderId?: (v: string | null) => void;
	selectedFolder?: FolderData;
	disabled?: boolean;
}

export function FolderSelectModal({
	folderId,
	setFolderId,
	selectedFolder,
	disabled = false,
}: FolderSelectModalProps) {
	const { t } = useTranslation();
	const { user } = useAuth();
	const { loadTree, loadingTree, hasLoadedTree, createFolder } = useFolders();
	const [open, setOpen] = useState(false);
	const [creatingParentId, setCreatingParentId] = useState<
		string | null | undefined
	>(undefined);
	const [isCreating, setIsCreating] = useState(false);

	const handleOpen = () => {
		setCreatingParentId(undefined);
		setOpen(true);
		if (user && !hasLoadedTree && !loadingTree) {
			loadTree();
		}
	};

	return (
		<>
			<button
				type="button"
				disabled={disabled}
				onClick={handleOpen}
				className={cn(
					"w-full h-10 px-3 rounded-lg border border-input bg-background text-sm flex items-center justify-between cursor-pointer transition-colors outline-none hover:bg-accent/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
					selectedFolder
						? "text-foreground font-medium"
						: "text-muted-foreground",
				)}
			>
				<div className="flex items-center gap-2 min-w-0">
					<Folder
						className="w-4 h-4 shrink-0"
						style={{
							color:
								selectedFolder?.color || "var(--color-primary)",
							fill: selectedFolder?.color
								? `${selectedFolder.color}20`
								: undefined,
						}}
					/>
					<span className="truncate">
						{selectedFolder
							? selectedFolder.name
							: t("profile.root_no_folder")}
					</span>
				</div>
				{loadingTree ? (
					<Loader2 className="w-4 h-4 text-muted-foreground animate-spin shrink-0" />
				) : (
					<ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
				)}
			</button>

			<Dialog
				open={open}
				onOpenChange={(val) => {
					setOpen(val);
					if (!val) setCreatingParentId(undefined);
				}}
			>
				<DialogContent className="sm:max-w-lg">
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2 text-base">
							{creatingParentId !== undefined ? (
								<button
									type="button"
									onClick={() =>
										setCreatingParentId(undefined)
									}
									className="p-1 -ml-1 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
								>
									<ArrowLeft className="w-4 h-4" />
								</button>
							) : (
								<Folder className="w-4 h-4 text-primary" />
							)}
							<span>
								{creatingParentId !== undefined
									? t("folders.create_new")
									: t("tools.password_manager.folder")}
							</span>
						</DialogTitle>
					</DialogHeader>

					{creatingParentId !== undefined ? (
						<FolderForm
							submitLabel={t("folders.create")}
							disabled={isCreating}
							onCancel={() => setCreatingParentId(undefined)}
							onSubmit={async (name, color) => {
								setIsCreating(true);
								try {
									const created = await createFolder(
										name,
										creatingParentId ?? null,
										color,
									);
									if (created?._id) {
										setFolderId?.(created._id);
									}
									setCreatingParentId(undefined);
								} finally {
									setIsCreating(false);
								}
							}}
						/>
					) : (
						<div className="max-h-[60vh] overflow-y-auto py-2">
							<FolderTreeList
								folderId={folderId}
								setFolderId={setFolderId}
								onSelect={() => setOpen(false)}
								onRequestCreate={(pId) => {
									setCreatingParentId(pId);
								}}
								className="max-h-none"
							/>
						</div>
					)}
				</DialogContent>
			</Dialog>
		</>
	);
}
