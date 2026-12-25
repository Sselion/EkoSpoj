import React, { ReactNode, useState } from "react";
import {
    Box, Button, Dialog, DialogActions, DialogContent, DialogContentText,
    FormControl, InputLabel, MenuItem, Select, Stack, Typography
} from "@mui/material";
import { FormType, Item } from "./types";

interface FormShellProps {
    type: FormType;
    /** what the form works with, e.g. "kategorii" */
    noun: string;
    items: Item[];
    selectedId: number | null;
    onSelect: (id: number | null) => void;
    /** sends the data; rejects with a message for the user */
    onSubmit: () => Promise<void>;
    deleteWarning: string;
    children: ReactNode;
}

export const isFormDisabled = (type: FormType, selectedId: number | null) =>
    type === "Smazat" || (type === "Upravit" && selectedId === null);

export const fieldSx = (disabled: boolean) => ({ backgroundColor: disabled ? '#f5f5f5' : 'transparent' });

/** Shared part of the admin forms: title, item picker, submit button, delete confirmation and result. */
function FormShell({ type, noun, items, selectedId, onSelect, onSubmit, deleteWarning, children }: FormShellProps) {
    const [error, setError] = useState<string>("");
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
    const [isSending, setIsSending] = useState<boolean>(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState<boolean>(false);

    const needsSelection = type !== "Přidat";

    const handleSelect = (id: number) => {
        setError("");
        setIsSubmitted(false);
        onSelect(id);
    };

    const send = async () => {
        setIsConfirmOpen(false);
        setError("");
        setIsSubmitted(false);
        setIsSending(true);
        try {
            await onSubmit();
            onSelect(null);
            setIsSubmitted(true);
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setIsSending(false);
        }
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (type === "Smazat") {
            setIsConfirmOpen(true);
        } else {
            send();
        }
    };

    return (
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
            <Typography variant="h4" gutterBottom sx={{
                display: "block"
            }}>
                {type} {noun}
            </Typography>
            {needsSelection && (
                <FormControl>
                    <InputLabel id="admin-item-label">Vybrat {noun}</InputLabel>
                    <Select
                        labelId="admin-item-label"
                        id="admin-item-select"
                        label={`Vybrat ${noun}`}
                        value={selectedId === null ? "" : String(selectedId)}
                        onChange={event => handleSelect(Number(event.target.value))}
                    >
                        {items.map(item => (
                            <MenuItem key={item.id} value={String(item.id)}>{item.name}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
            )}

            {children}

            <Button type="submit" disabled={isSending || (needsSelection && selectedId === null)}
                    sx={{
                        mt: 2,
                        backgroundColor: "#83C089",
                        color: "white",
                        "&:hover": {
                            backgroundColor: "#83C089"
                        }
                    }}
            >
                <Typography variant="subtitle1" sx={{
                    display: "block"
                }}>
                    {type === "Smazat" ? "Smazat" : "Odeslat"}
                </Typography>
            </Button>
            {(isSubmitted || error) && (
                <Box sx={{ mt: 1 }}>
                    <Typography sx={{
                        color: error ? "red" : "green",
                        fontWeight: "bold"
                    }}>
                        {error || (type === "Smazat" ? "Úspěšně smazáno!" : "Úspěšně odesláno!")}
                    </Typography>
                </Box>
            )}

            <Dialog open={isConfirmOpen} onClose={() => setIsConfirmOpen(false)}>
                <DialogContent>
                    <DialogContentText>
                        Opravdu smazat „{items.find(item => item.id === selectedId)?.name}“? {deleteWarning}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button color="inherit" onClick={() => setIsConfirmOpen(false)}>Zrušit</Button>
                    <Button color="error" onClick={send}>Ano, smazat</Button>
                </DialogActions>
            </Dialog>
        </Stack>
    );
}

export default FormShell;
