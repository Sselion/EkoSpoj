import React from "react";
import { Typography, Box, Dialog, Button, Tooltip } from "@mui/material";
import ContactIcon from "./ContactIcon";
import ProjectTag from "./ProjectTag";

interface ProjectModalProps {
    handleClose: VoidFunction;
    isOpen: boolean;
    project: Record<string, any>,
}

function ProjectModal({ handleClose, isOpen, project }: ProjectModalProps) {
    return (
        <Dialog open={isOpen} onClose={handleClose} sx={{ borderRadius: "20px" }}>
            <Box
                sx={{
                    pb: 3,
                    px: 5
                }}>
                <Box
                    sx={{
                        mt: 1,
                        mb: 2,
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "flex-start",
                        flexWrap: "wrap"
                    }}>
                    {project.tagsName.map((category: string) => (
                        <ProjectTag key={category} tag={category}/>
                    ))}
                </Box>
                <Typography variant="h3" sx={{ textAlign: "center" }}>
                    {project.name}
                </Typography>
                <Box
                    sx={{
                        mt: 2,
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "center"
                    }}>
                    {project.contacts.map((contact: Record<string, any>, index: number) => (
                        <Tooltip title={contact.typeName} key={`${contact.typeName}-${index}`}>
                            <a key={contact.value} href={contact.value} target="_blank" rel="noopener noreferrer"
                               className="icon-link">
                                <ContactIcon typeName={contact.typeName}/>
                            </a>
                        </Tooltip>
                    ))}
                </Box>
                <Box
                    sx={{
                        mt: 2,
                        mb: 3
                    }}>
                    <Typography variant="body1" style={{ textAlign: 'justify' }}>
                        {project.description}
                    </Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <Button sx={{
                        borderRadius: "20px",
                        color: "#297229",
                        backgroundColor: "#E8FFE8",
                        p: 1,
                        px: 2,
                        boxShadow: "rgba(0, 0, 0, 0.24) 0px 3px 8px",
                        ml: 1,
                        mt: 1,
                        "&:hover": {
                            backgroundColor: "#e8ffe8"
                        },
                        "&:active, &:focus": {
                            backgroundColor: "#83C089",
                            color: "white",
                        }
                    }} onClick={handleClose}>
                        <Typography variant="caption">
                            Zavřít
                        </Typography>
                    </Button>
                </Box>
            </Box>
        </Dialog>
    );
}

export default ProjectModal;
