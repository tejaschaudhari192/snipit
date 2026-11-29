import React from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useFolders } from "@/context/FolderContext";
import { Folder } from "lucide-react";
import { useTranslation } from "react-i18next";
import { type FolderData } from "@/types/pastes";
import { FolderForm } from "./folder-form";

interface CreateFolderDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	parentId?: string | null;
	folderToEdit?: FolderData;
}

export const CreateFolderDialog: React.FC<CreateFolderDialogProps> = ({
	open,
	onOpenChange,
	parentId = null,
	folderToEdit,
}) => {
	const { t } = useTranslation();
	const { createFolder, renameFolder } = useFolders();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2 text-base">
						<Folder className="w-4 h-4 text-primary" />
						{folderToEdit
							? t("folders.rename_folder")
							: t("folders.create_new")}
					</DialogTitle>
				</DialogHeader>

				<FolderForm
					initialName={folderToEdit?.name || ""}
					initialColor={folderToEdit?.color || null}
					submitLabel={
						folderToEdit
							? t("common.actions.save")
							: t("folders.create")
					}
					onCancel={() => onOpenChange(false)}
					onSubmit={(name, color) => {
						onOpenChange(false);
						if (folderToEdit) {
							renameFolder(folderToEdit._id, name, color);
						} else {
							createFolder(name, parentId, color);
						}
					}}
				/>
			</DialogContent>
		</Dialog>
	);
};
