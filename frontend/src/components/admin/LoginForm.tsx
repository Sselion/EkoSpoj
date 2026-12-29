import React, { useState } from "react";
import { Box, Button, Stack, TextField, Typography } from "@mui/material";
import { LoginFormData, LoginFormProps } from "./types";


function LoginForm({handleLogin}: LoginFormProps) {
    const [formData, setFormData] = useState<LoginFormData>({
        email: "",
        password: ""
    })
    const [error, setError] = useState<string>("");
    const [isSending, setIsSending] = useState<boolean>(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        const { name, value } = e.target;

        setFormData((prevData: LoginFormData) => ({
            ...prevData, [name]: value
        }))
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsSending(true);

        fetch("/api/Auth/login", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
        })
            .then(response => {
                if (response.ok) {
                    handleLogin();
                    return;
                }
                setFormData(prevData => ({ ...prevData, password: "" }));
                setError(response.status === 401
                    ? "Nesprávný e-mail nebo heslo. Po více pokusech se účet na 15 minut zamkne."
                    : "Přihlášení se nezdařilo, zkuste to později.");
            })
            .catch(() => setError("Server není dostupný."))
            .finally(() => setIsSending(false));
    }

    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, textAlign: "center", maxWidth: "400px", margin: '0 auto', mt: 15 }}>
            <Stack spacing={1}>
                <TextField
                    id="login-email"
                    label="E-mail"
                    name="email"
                    type="email"
                    autoComplete="username"
                    sx={{ width: '100%' }}
                    onChange={handleChange}
                    value={formData.email}
                />
                <TextField
                    id="login-password"
                    label="Heslo"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    sx={{ width: '100%' }}
                    onChange={handleChange}
                    value={formData.password}
                />
            </Stack>
            <Button type="submit" disabled={isSending}
                    sx={{
                        mt: 2,
                        backgroundColor: "#83C089",
                        color: "white"
                    }}
            >
                <Typography variant="subtitle1" sx={{
                    display: "block"
                }}>
                    Přihlásit se
                </Typography>
            </Button>
            {error && (
                <Typography sx={{ mt: 1, color: "red" }}>{error}</Typography>
            )}
        </Box>
    );
}

export default LoginForm;