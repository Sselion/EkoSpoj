import React, { useState } from "react";
import { TextField } from "@mui/material";
import { FormProps } from "./types";
import { admApi } from "./api";
import FormShell, { fieldSx, isFormDisabled } from "./FormShell";

function TagForm({ type, data, onChanged }: FormProps) {
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [name, setName] = useState<string>("");
    const disabled = isFormDisabled(type, selectedId);

    const handleSelect = (id: number | null) => {
        setSelectedId(id);
        setName(data.tags.find(item => item.id === id)?.name ?? "");
    };

    const handleSubmit = async () => {
        if (type === "Přidat") await admApi("AdmTag", "POST", { name });
        if (type === "Upravit") await admApi("AdmTag", "PUT", { id: selectedId, name });
        if (type === "Smazat") await admApi(`AdmTag/${selectedId}`, "DELETE");
        onChanged();
    };

    return (
        <FormShell type={type} noun="tag" items={data.tags} selectedId={selectedId}
                   onSelect={handleSelect} onSubmit={handleSubmit}
                   deleteWarning="Tag zmizí i ze všech projektů, projekty zůstanou.">
            <TextField
                label="Název tagu"
                name="name"
                value={name}
                onChange={e => setName(e.target.value)}
                fullWidth
                required
                disabled={disabled}
                sx={fieldSx(disabled)}
            />
        </FormShell>
    )
}

export default TagForm;
