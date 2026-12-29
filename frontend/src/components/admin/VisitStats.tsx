import React, { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { admApi } from "./api";
import { VisitStatsData, VisitSummary } from "./types";

function VisitStats() {
    const [stats, setStats] = useState<VisitStatsData | null>(null);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        admApi<VisitStatsData>("AdmVisits")
            .then(setStats)
            .catch(e => setError((e as Error).message));
    }, []);

    const renderRow = (key: string, row: VisitSummary, isBold: boolean = false) => (
        <TableRow key={key} sx={{ "& td": { fontWeight: isBold ? "bold" : "normal" } }}>
            <TableCell>{row.name}</TableCell>
            <TableCell align="right">{row.today}</TableCell>
            <TableCell align="right">{row.last30Days}</TableCell>
            <TableCell align="right">{row.total}</TableCell>
        </TableRow>
    );

    return (
        <>
            <Typography variant="h4" gutterBottom>Statistiky</Typography>
            {error && <Typography sx={{ color: "red", fontWeight: "bold" }}>{error}</Typography>}
            {stats && (
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Zobrazení</TableCell>
                            <TableCell align="right">Dnes</TableCell>
                            <TableCell align="right">30 dní</TableCell>
                            <TableCell align="right">Celkem</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {renderRow("site", stats.site, true)}
                        {stats.categories.map((row, index) => renderRow(`category-${index}`, row))}
                    </TableBody>
                </Table>
            )}
        </>
    );
}

export default VisitStats;
