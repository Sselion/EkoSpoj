import React, { useEffect } from "react";
import NavBar from "./NavBar";
import NavTag from "./NavTag";
import ProjectCard from "./ProjectCard";
import { useParams, useNavigate } from "react-router-dom";
import { Typography, Grid, Box, Skeleton } from "@mui/material";
import { countCategoryView } from "../visits";

interface CategoryPageProps {
    categories: Record<string, any>[],
    projects: Record<string, any>[],
}

function CategoryPage({ categories, projects }: CategoryPageProps) {
    const { categoryName } = useParams();
    const foundCategory = categories.find(({ shortName }) => shortName === categoryName);
    const categoryProjects = projects.filter(project => project.categoriesName.includes(foundCategory?.shortName));
    const navigate = useNavigate();

    const categoryExists = categories.some(category => category.shortName === categoryName);

    useEffect(() => {
        if (categories.length > 0 && !categoryExists) {
            navigate('/404');
        }
    }, [categoryExists, navigate, categories]);

    const shownCategory = foundCategory?.shortName;
    useEffect(() => {
        if (shownCategory) countCategoryView(shownCategory);
    }, [shownCategory]);

    return (
        <>
            <Box sx={{ display: "flex", flexDirection: 'row', mt: 11 }}>
                <Grid container spacing={1} sx={{ width: '100%', justifyContent: 'center' }}>
                    {categories.length > 0 ? (
                        categories.map((category, index) => (
                            <Grid key={category.shortName}>
                                <NavTag category={category}/>
                            </Grid>
                        ))
                    ) : (
                        <Grid container sx={{ justifyContent: 'center' }} size={12}>
                            <Skeleton variant="rounded" height={50}
                                      sx={{ borderRadius: "20px", width: "65%", height: "36px" }}/>
                        </Grid>
                    )}
                </Grid>
            </Box>
            <Box sx={{
                display: "flex",
                textAlign: "center",
                justifyContent: "center",
                maxWidth: "70%",
                margin: '0 auto',
                mt: 2,
                p: 3
            }}>
                <Typography variant="h3">
                    {foundCategory?.name}
                </Typography>
            </Box>
            <Box
                sx={{
                    display: "flex",
                    p: 3,
                    textAlign: "center",
                    maxWidth: "70%",
                    margin: '0 auto',
                    mt: 0,
                    flexDirection: 'column'
                }}>
                <Box sx={{ display: "flex", textAlign: "center" }}>
                    <Grid container spacing={1} sx={{ width: '100%', justifyContent: "center" }}>
                        {projects.length > 0 ? (
                            categoryProjects.map((project, index) => (
                                <Grid
                                    key={project.name}
                                    size={{
                                        xs: 12,
                                        md: 6,
                                        lg: 4,
                                        xl: 3
                                    }}
                                    sx={{
                                        justifyContent: "center",
                                        alignItems: "center",
                                        display: "flex"
                                    }}>
                                    <ProjectCard project={project}/>
                                </Grid>))
                        ) : (
                            <>
                                <Skeleton variant="rounded" sx={{ width: "296px", height: "470px", mr: 2 }}/>
                                <Skeleton variant="rounded" sx={{ width: "296px", height: "470px", mr: 2 }}/>
                                <Skeleton variant="rounded" sx={{ width: "296px", height: "470px", mr: 2 }}/>
                                <Skeleton variant="rounded" sx={{ width: "296px", height: "470px", mr: 2 }}/>
                            </>
                        )
                        }
                    </Grid>
                </Box>
            </Box>
        </>
    );
}

export default CategoryPage;
