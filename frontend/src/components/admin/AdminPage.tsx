import React, { useCallback, useEffect, useState } from "react";
import {
    Box,
    Grid,
    Stack,
    Button,
    Paper,
} from "@mui/material";
import LoginForm from "./LoginForm";
import NavButton from "./NavButton";
import { AdminData, AdminProps, Category, FormType, Item, Project } from "./types";
import { admApi } from "./api";
import CategoryForm from "./CategoryForm";
import ProjectForm from "./ProjectForm";
import TagForm from "./TagForm";
import SubNavButton from "./SubNavButton";
import VisitStats from "./VisitStats";

function AdminPage({ onDataChange }: AdminProps) {
    const [isLogged, setIsLogged] = useState<boolean | null>(null);
    const [data, setData] = useState<AdminData>({ categories: [], tags: [], projects: [], contactTypes: [] });
    const [selectedForm, setSelectedForm] = useState<number>(0);
    const [selection, setSelection] = useState<number>(0);
    const [selectedType, setSelectedType] = useState<FormType>('Přidat');

    useEffect(() => {
        fetch("/api/Auth/me")
            .then(response => setIsLogged(response.ok))
            .catch(() => setIsLogged(false));
    }, []);

    const loadData = useCallback(async () => {
        try {
            const [categories, tags, projects, contactTypes] = await Promise.all([
                admApi<Category[]>("AdmCategory"),
                admApi<Item[]>("AdmTag"),
                admApi<Project[]>("AdmProject"),
                admApi<Item[]>("AdmContactType"),
            ]);
            setData({ categories, tags, projects, contactTypes });
        } catch (error) {
            window.alert((error as Error).message);
        }
    }, []);

    useEffect(() => {
        if (isLogged) loadData();
    }, [isLogged, loadData]);

    const handleChanged = () => {
        loadData();
        onDataChange();
    };

    function handleLogin() {
        setIsLogged(true);
    }
    function handleLogout() {
        fetch("/api/Auth/logout", { method: 'POST' })
            .then(response => {
                // 401 means the session has already expired
                if (!response.ok && response.status !== 401) {
                    throw new Error('Odhlášení se nezdařilo');
                }
                setIsLogged(false);
            })
            .catch(error => {
                window.alert(error);
            });
    }

    const handleSelectionClick= (selectionNumber: number, type: FormType) => {
        setSelection(selectionNumber);
        setSelectedForm(0);
        setSelectedType(type);
    }
    const handleStatsClick = () => {
        setSelection(4);
        setSelectedForm(0);
    };
    const handleDetailButtonClick = (formNumber: number) => {
        setSelectedForm(formNumber);
    };

    return (
        <Box sx={{ textAlign: "center", maxWidth: "900px", margin: '0 auto', mb: 5 }}>
            {isLogged === false && (
                <LoginForm handleLogin={handleLogin}/>
            )}

            {isLogged && (
                <Box sx={{
                    display: "flex",
                    flexDirection: "column",
                    mt: 11,
                    textAlign: "center",
                    justifyContent: 'center'
                }}>
                    <Box sx={{ textAlign: 'right', mb: 2 }}>
                        <Button onClick={handleLogout} color="inherit">Odhlásit se</Button>
                    </Box>
                    <Grid container columnSpacing={{ xs: 2 }} sx={{ width: '100%', justifyContent: 'center'}}>
                        <Grid container columnSpacing={{ xs: 2 }} sx={{ width: '100%', justifyContent: 'center', mb: 2}}>
                            <Grid>
                                <NavButton type="Přidat" onClick={() => handleSelectionClick(1, "Přidat")}/>
                            </Grid>
                            <Grid>
                                <NavButton type="Upravit" onClick={() => handleSelectionClick(2, "Upravit")} />
                            </Grid>
                            <Grid>
                                <NavButton type="Smazat" onClick={() => handleSelectionClick(3, "Smazat")}/>
                            </Grid>
                            <Grid>
                                <NavButton type="Statistiky" onClick={handleStatsClick}/>
                            </Grid>
                        </Grid>

                        {selection === 1 &&
                        (<Grid container columnSpacing={{ xs: 2 }} sx={{ width: '100%', justifyContent: 'center' }}>
                            <Grid>
                                <SubNavButton type="Přidat kategorii" onClick={() => handleDetailButtonClick(1)}/>
                            </Grid>
                            <Grid>
                                <SubNavButton type="Přidat tag" onClick={() => handleDetailButtonClick(2)}/>
                            </Grid>
                            <Grid>
                                <SubNavButton type="Přidat projekt" onClick={() => handleDetailButtonClick(3)}/>
                            </Grid>
                        </Grid>)
                        }
                        {selection === 2 &&
                            (<Grid container columnSpacing={{ xs: 2 }} sx={{ width: '100%', justifyContent: 'center' }}>
                                <Grid>
                                    <SubNavButton type="Upravit kategorii" onClick={() => handleDetailButtonClick(1)}/>
                                </Grid>
                                <Grid>
                                    <SubNavButton type="Upravit tag" onClick={() => handleDetailButtonClick(2)}/>
                                </Grid>
                                <Grid>
                                    <SubNavButton type="Upravit projekt" onClick={() => handleDetailButtonClick(3)}/>
                                </Grid>
                            </Grid>)
                        }
                        {selection === 3 &&
                            (<Grid container columnSpacing={{ xs: 2 }} sx={{ width: '100%', justifyContent: 'center' }}>
                                <Grid>
                                    <SubNavButton type="Smazat kategorii" onClick={() => handleDetailButtonClick(1)}/>
                                </Grid>
                                <Grid>
                                    <SubNavButton type="Smazat tag" onClick={() => handleDetailButtonClick(2)}/>
                                </Grid>
                                <Grid>
                                    <SubNavButton type="Smazat projekt" onClick={() => handleDetailButtonClick(3)}/>
                                </Grid>
                            </Grid>)
                        }
                    </Grid>

                    {selection === 4 && (
                        <Stack direction="column" sx={{ width: "100%", alignItems: 'center' }}>
                            <Paper sx={{ p: 3, px: 5, width: "600px", maxWidth: "100%" }}>
                                <VisitStats/>
                            </Paper>
                        </Stack>
                    )}

                    {selectedForm !== 0 && (
                        <Stack direction="column"
                               sx={{ mt: 5, width: "100%", justifyContent: 'center', alignItems: 'center' }}>
                            <Paper sx={{ p: 3, px: 5, width: "600px" }}>
                                {selectedForm === 1 && <CategoryForm type={selectedType} data={data} onChanged={handleChanged}/>}
                                {selectedForm === 2 && <TagForm type={selectedType} data={data} onChanged={handleChanged}/>}
                                {selectedForm === 3 && <ProjectForm type={selectedType} data={data} onChanged={handleChanged}/>}
                            </Paper>
                        </Stack>
                    )}
                </Box>
            )}
        </Box>
    );
}

export default AdminPage;