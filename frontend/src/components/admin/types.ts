
export interface LoginFormData {
    email: string;
    password: string;
}

export interface LoginFormProps {
    handleLogin: () => void;
}

export interface NavButtonProps {
    type: string;
    onClick: () => void;
}

export interface AdminProps {
    onDataChange: () => void;
}

export interface RemoveButtonProps {
    removeItem: () => void;
    disabled: boolean;
}

export type FormType = "Přidat" | "Upravit" | "Smazat";

export interface Item {
    id: number;
    name: string;
}

export interface Category extends Item {
    shortName: string;
}

export interface Contact {
    typeName: string;
    value: string;
}

export interface Project extends Item {
    shortDescription: string;
    description: string;
    logoPath: string;
    tags: string[];
    /** shortNames of the categories */
    categories: string[];
    contacts: Contact[];
}

export interface AdminData {
    categories: Category[];
    tags: Item[];
    projects: Project[];
    contactTypes: Item[];
}

export interface VisitSummary {
    name: string;
    today: number;
    last30Days: number;
    total: number;
}

export interface VisitStatsData {
    site: VisitSummary;
    categories: VisitSummary[];
}

export interface FormProps {
    type: FormType;
    data: AdminData;
    onChanged: () => void;
}
