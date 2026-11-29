import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Folder } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FOLDER_COLORS } from "@/constants";

interface FolderFormProps {
	initialName?: string;
	initialColor?: string | null;
	submitLabel: string;
	disabled?: boolean;
	onCancel: () => void;
	onSubmit: (name: string, color: string | null) => void | Promise<void>;
}

export const FolderForm: React.FC<FolderFormProps> = ({
	initialName = "",
	initialColor = null,
	submitLabel,
	disabled = false,
	onCancel,
	onSubmit,
}) => {
	const { t } = useTranslation();
	const [name, setName] = useState(initialName);
	const [selectedColor, setSelectedColor] = useState<string>(
		initialColor || "",
	);

	useEffect(() => {
		setName(initialName);
		setSelectedColor(initialColor || "");
	}, [initialName, initialColor]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const trimmed = name.trim();
		if (!trimmed || disabled) return;
		void onSubmit(trimmed, selectedColor || null);
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-4 py-2">
			<div className="flex items-center gap-3 p-2 rounded-xl border border-border bg-muted/20">
				<Folder
					className="w-5 h-5 shrink-0 ml-1"
					style={{
						color: selectedColor || "currentColor",
						fill: selectedColor ? `${selectedColor}20` : undefined,
					}}
				/>
				<Input
					autoFocus
					placeholder={t("folders.enter_name")}
					value={name}
					onChange={(e) => setName(e.target.value)}
					required
					disabled={disabled}
					className="border-0 bg-transparent shadow-none focus-visible:ring-0 px-1"
				/>
			</div>

			<div className="space-y-2">
				<p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
					{t("folders.color_tag")}
				</p>
				<div className="flex items-center gap-2 flex-wrap">
					{FOLDER_COLORS.map((color) => (
						<button
							key={color.name}
							type="button"
							title={color.name}
							onClick={() => setSelectedColor(color.hex)}
							className={cn(
								"w-6 h-6 rounded-full border transition-transform cursor-pointer",
								selectedColor === color.hex
									? "ring-2 ring-primary ring-offset-2 ring-offset-background scale-110"
									: "border-border hover:scale-105",
							)}
							style={{
								backgroundColor: color.hex || "transparent",
							}}
						/>
					))}
				</div>
			</div>

			<div className="flex justify-end gap-2 pt-2">
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={onCancel}
					disabled={disabled}
				>
					{t("common.actions.cancel")}
				</Button>
				<Button
					type="submit"
					size="sm"
					disabled={!name.trim() || disabled}
				>
					{submitLabel}
				</Button>
			</div>
		</form>
	);
};
