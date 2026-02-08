import { useState, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Camera, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

interface AvatarUploadProps {
    currentImageUrl?: string | null;
    displayName: string;
    onImageChange: (file: File | null) => void;
    onImageRemove: () => void;
}

export function AvatarUpload({
    currentImageUrl,
    displayName,
    onImageChange,
    onImageRemove,
}: AvatarUploadProps) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith("image/")) {
            toast.error("Please upload an image file");
            return;
        }

        // Validate file size (e.g., 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5MB");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setPreviewUrl(reader.result as string);
        };
        reader.readAsDataURL(file);
        onImageChange(file);
    };

    const handleRemove = () => {
        setPreviewUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        onImageRemove();
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    // Determine what to show: preview -> current -> fallback
    const displaySource = previewUrl || currentImageUrl;
    const showRemoveButton = !!previewUrl || !!currentImageUrl;

    return (
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="relative group cursor-pointer" onClick={triggerFileInput}>
                <Avatar className="h-24 w-24 sm:h-32 sm:w-32 border-2 border-border transition-opacity group-hover:opacity-90">
                    <AvatarImage src={displaySource || undefined} className="object-cover" />
                    <AvatarFallback className="text-4xl bg-muted">
                        {displayName.substring(0, 2).toUpperCase() || "U"}
                    </AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                    <Camera className="h-8 w-8 text-white" />
                </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
                <div className="space-y-1">
                    <h3 className="font-medium leading-none">Profile Picture</h3>
                    <p className="text-sm text-muted-foreground">
                        JPG, PNG or GIF. Max 5MB.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={triggerFileInput}
                        className="h-8"
                    >
                        <Upload className="mr-2 h-3.5 w-3.5" />
                        Upload
                    </Button>
                    {showRemoveButton && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRemove}
                            className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                            <Trash2 className="mr-2 h-3.5 w-3.5" />
                            Remove
                        </Button>
                    )}
                </div>
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                />
            </div>
        </div>
    );
}
