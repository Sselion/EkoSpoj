import React, { useEffect, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import RemoveButton from "./RemoveButton";

interface LogoFieldProps {
    /** path of the stored logo inside /images, empty if there is none */
    logoPath: string;
    /** newly chosen file, not uploaded yet */
    file: File | null;
    disabled: boolean;
    onFileChange: (file: File) => void;
    onRemove: () => void;
}

function LogoField({ logoPath, file, disabled, onFileChange, onRemove }: LogoFieldProps) {
    const [fileUrl, setFileUrl] = useState<string>("");

    useEffect(() => {
        if (!file) {
            setFileUrl("");
            return;
        }
        const url = URL.createObjectURL(file);
        setFileUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    const previewUrl = fileUrl || (logoPath && `/images/${logoPath}`);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const chosen = event.target.files?.[0];
        if (chosen) onFileChange(chosen);
        // allows choosing the same file again
        event.target.value = "";
    };

    return (
        <Box sx={{ textAlign: "left" }}>
            <Stack direction="row" spacing={2} sx={{
                alignItems: "center"
            }}>
                <Button component="label" variant="outlined" color="inherit" disabled={disabled}>
                    {previewUrl ? "Změnit logo" : "Vybrat logo"}
                    <input type="file" hidden accept="image/png,image/jpeg,image/webp"
                           disabled={disabled} onChange={handleChange}/>
                </Button>
                {previewUrl && (
                    <>
                        <Box component="img" src={previewUrl} alt="Náhled loga"
                             sx={{ height: 60, maxWidth: 200, objectFit: "contain" }}/>
                        <RemoveButton removeItem={onRemove} disabled={disabled}/>
                    </>
                )}
            </Stack>
            <Typography variant="caption" sx={{
                color: "text.secondary"
            }}>
                PNG, JPG nebo WebP, nejvýše 5 MB
            </Typography>
        </Box>
    );
}

export default LogoField;
