import React, { useState } from "react";
import {
    Box, Button,
    Checkbox, Divider,
    FormControl,
    InputLabel,
    ListItemText,
    MenuItem,
    OutlinedInput,
    Select, SelectChangeEvent, Stack,
    TextField, Typography
} from "@mui/material";


import { Contact, FormProps } from "./types";
import { admApi } from "./api";
import FormShell, { fieldSx, isFormDisabled } from "./FormShell";
import LogoField from "./LogoField";
import RemoveButton from "./RemoveButton";

const emptyForm = { name: "", shortDescription: "", description: "", logoPath: "", web: "" };

function ProjectForm({ type, data, onChanged }: FormProps) {
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [selectedContactType, setSelectedContactType] = useState<string>('');
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [formData, setFormData] = useState(emptyForm);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const disabled = isFormDisabled(type, selectedId);

    const handleSelect = (id: number | null) => {
        const project = data.projects.find(item => item.id === id);
        // the first web address has its own field, everything else is in the list
        const web = project?.contacts.find(contact => contact.typeName === "Web");

        setSelectedId(id);
        setFormData(project ? {
            name: project.name,
            shortDescription: project.shortDescription,
            description: project.description,
            logoPath: project.logoPath,
            web: web?.value ?? ""
        } : emptyForm);
        setLogoFile(null);
        setSelectedTags(project?.tags ?? []);
        setSelectedCategories(project?.categories ?? []);
        setContacts(project?.contacts.filter(contact => contact !== web) ?? []);
        setSelectedContactType("");
    };

    const handleFormChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setFormData(prevValue => ({ ...prevValue, [name]: value }));
    };

    const handleCategoryChange = (event: SelectChangeEvent<typeof selectedCategories>) => {
        const value = event.target.value;
        setSelectedCategories(
            typeof value === 'string' ? value.split(',') : value,
        );
    };

    const handleTagChange = (event: SelectChangeEvent<typeof selectedTags>) => {
        const value = event.target.value;
        setSelectedTags(
            typeof value === 'string' ? value.split(',') : value,
        );
    };

    const handleContactAdd = () => {
        if (selectedContactType) {
            setContacts(prevContacts => [...prevContacts, { typeName: selectedContactType, value: "" }]);
            setSelectedContactType("");
        }
    };

    const handleContactChange = (index: number, value: string) => {
        setContacts(prevContacts => prevContacts.map((contact, i) => i === index ? { ...contact, value } : contact));
    };

    const handleContactRemove = (index: number) => {
        setContacts(prevContacts => prevContacts.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        const { web, ...texts } = formData;

        if (logoFile && type !== "Smazat") {
            if (logoFile.size > 5 * 1024 * 1024) throw new Error("Logo může mít nejvýše 5 MB.");

            const upload = new FormData();
            upload.append("file", logoFile);
            const { logoPath } = await admApi<{ logoPath: string }>("AdmLogo", "POST", upload);

            // keep the path, so that a retry after a failed save does not upload the file again
            texts.logoPath = logoPath;
            setLogoFile(null);
            setFormData(prevValue => ({ ...prevValue, logoPath }));
        }

        const project = {
            ...texts,
            tags: selectedTags,
            categories: selectedCategories,
            contacts: [{ typeName: "Web", value: web }, ...contacts]
                .filter(contact => contact.value.trim() !== "")
                .map(({ typeName, value }) => ({ typeName, value })),
        };

        if (type === "Přidat") await admApi("AdmProject", "POST", project);
        if (type === "Upravit") await admApi("AdmProject", "PUT", { id: selectedId, ...project });
        if (type === "Smazat") await admApi(`AdmProject/${selectedId}`, "DELETE");
        onChanged();
    };

    const availableContactTypes = data.contactTypes.filter(({ name }) =>
        name !== "Web" && !contacts.some(contact => contact.typeName === name));

    const categoryLabel = (shortName: string) =>
        data.categories.find(category => category.shortName === shortName)?.name ?? shortName;

    return (
        <FormShell type={type} noun="projekt" items={data.projects} selectedId={selectedId}
                   onSelect={handleSelect} onSubmit={handleSubmit}
                   deleteWarning="Smažou se i jeho kontakty a nejde to vrátit zpět.">
            <TextField
                label="Název projektu"
                name="name"
                fullWidth
                required
                value={formData.name}
                onChange={handleFormChange}
                disabled={disabled}
                sx={fieldSx(disabled)}
            />
            <TextField
                label="Krátký popisek"
                name="shortDescription"
                fullWidth
                multiline
                value={formData.shortDescription}
                onChange={handleFormChange}
                disabled={disabled}
                sx={fieldSx(disabled)}
            />
            <TextField
                label="Popisek"
                name="description"
                fullWidth
                multiline
                value={formData.description}
                onChange={handleFormChange}
                disabled={disabled}
                sx={fieldSx(disabled)}
            />
            <LogoField
                logoPath={formData.logoPath}
                file={logoFile}
                disabled={disabled}
                onFileChange={setLogoFile}
                onRemove={() => {
                    setLogoFile(null);
                    setFormData(prevValue => ({ ...prevValue, logoPath: "" }));
                }}
            />
            <FormControl>
                <InputLabel id="admin-tag-input">Tagy</InputLabel>
                <Select
                    labelId="admin-tag-input"
                    id="admin-tag-input"
                    multiple
                    value={selectedTags}
                    onChange={handleTagChange}
                    input={<OutlinedInput label="Tagy"/>}
                    renderValue={(selected) => selected.join(', ')}
                    disabled={disabled}
                    sx={fieldSx(disabled)}
                >
                    {data.tags.map(({ name: tag }) => (
                        <MenuItem key={tag} value={tag}>
                            <Checkbox checked={selectedTags.includes(tag)}/>
                            <ListItemText primary={tag}/>
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
            <FormControl>
                <InputLabel id="admin-category-input">Kategorie</InputLabel>
                <Select
                    labelId="admin-category-input"
                    id="admin-category-input"
                    multiple
                    value={selectedCategories}
                    onChange={handleCategoryChange}
                    input={<OutlinedInput label="Kategorie"/>}
                    renderValue={(selected) => selected.map(categoryLabel).join(', ')}
                    disabled={disabled}
                    sx={fieldSx(disabled)}
                >
                    {data.categories.map(({ name, shortName }) => (
                        <MenuItem key={shortName} value={shortName}>
                            <Checkbox checked={selectedCategories.includes(shortName)}/>
                            <ListItemText primary={name}/>
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            <Divider/>
            {/*Kontakty*/}
            <Typography variant="body1">
                Kontakty
            </Typography>
            <Stack direction="row" divider={<Divider orientation="vertical" flexItem/>}
                   spacing={2} sx={{
                justifyContent: "space-between"
            }}>
                <TextField
                    label="Web"
                    name="web"
                    value={formData.web}
                    onChange={handleFormChange}
                    disabled={disabled}
                    sx={{ width: "544px", ...fieldSx(disabled) }}
                />
            </Stack>

            {/*Volitelné kontakty*/}
            {contacts.map((contact, index) => (
                <Stack
                    key={`${contact.typeName}-${index}`}
                    direction="row"
                    spacing={1}
                    sx={{
                        justifyContent: "space-between",
                        alignItems: "center"
                    }}>
                    <TextField
                        label={contact.typeName}
                        fullWidth
                        value={contact.value}
                        onChange={event => handleContactChange(index, event.target.value)}
                        disabled={disabled}
                        sx={fieldSx(disabled)}
                    />
                    <RemoveButton removeItem={() => handleContactRemove(index)} disabled={disabled}/>
                </Stack>
            ))}

            <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "left", pt: 3 }}>
                <FormControl sx={{ width: "200px" }}>
                    <InputLabel id="contact-type-select">Typ kontaktu</InputLabel>
                    <Select
                        labelId="contact-type-select"
                        id="contact-type-select"
                        label="Typ kontaktu"
                        value={selectedContactType}
                        onChange={event => setSelectedContactType(event.target.value)}
                        disabled={disabled}
                        sx={fieldSx(disabled)}
                    >
                        {availableContactTypes.map(({ name }) => (
                            <MenuItem key={name} value={name}>{name}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <Button onClick={handleContactAdd} disabled={disabled}
                        sx={{
                            ml: 5,
                            backgroundColor: "#83C089",
                            color: "white",
                            "&:hover": {
                                backgroundColor: "#83C089"
                            },
                            width: "300px"
                        }}
                >
                    <Typography variant="subtitle1" sx={{
                        display: "block"
                    }}>
                        Přidat kontakt
                    </Typography>
                </Button>
            </Box>

            <Divider/>
        </FormShell>
    );
}

export default ProjectForm;