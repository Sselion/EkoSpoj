import React, { useState } from "react";
import { TextField } from "@mui/material";
import { FormProps } from "./types";
import { admApi } from "./api";
import FormShell, { fieldSx, isFormDisabled } from "./FormShell";

const emptyCategory = { name: "", shortName: "" };

function CategoryForm({ type, data, onChanged }: FormProps) {
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [category, setCategory] = useState(emptyCategory);
    const disabled = isFormDisabled(type, selectedId);

    const handleSelect = (id: number | null) => {
        const selected = data.categories.find(item => item.id === id);
        setSelectedId(id);
        setCategory(selected ? { name: selected.name, shortName: selected.shortName } : emptyCategory);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setCategory(prevData => ({ ...prevData, [name]: value }));
    };

    const handleSubmit = async () => {
        if (type === "Přidat") await admApi("AdmCategory", "POST", category);
        if (type === "Upravit") await admApi("AdmCategory", "PUT", { id: selectedId, ...category });
        if (type === "Smazat") await admApi(`AdmCategory/${selectedId}`, "DELETE");
        onChanged();
    };

    return (
        <FormShell type={type} noun="kategorii" items={data.categories} selectedId={selectedId}
                   onSelect={handleSelect} onSubmit={handleSubmit}
                   deleteWarning="Smazat jde jen kategorii bez projektů.">
            <TextField
                label="Název kategorie"
                name="name"
                value={category.name}
                onChange={handleChange}
                fullWidth
                required
                disabled={disabled}
                sx={fieldSx(disabled)}
            />
            <TextField
                label="Zkratka do adresy"
                name="shortName"
                value={category.shortName}
                onChange={handleChange}
                fullWidth
                required
                helperText="Bez diakritiky a mezer, například Odpady"
                disabled={disabled}
                sx={fieldSx(disabled)}
            />
        </FormShell>
    )
}

export default CategoryForm;
