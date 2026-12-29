async function errorMessage(response: Response): Promise<string> {
    if (response.status === 401) return "Přihlášení vypršelo, přihlaste se znovu.";
    if (response.status === 413) return "Soubor je příliš velký.";
    if (response.status === 404) return "Položka už neexistuje.";

    try {
        const problem = await response.json();
        if (problem.errors) return (Object.values(problem.errors) as string[][]).flat().join(" ");
        if (problem.detail && response.status < 500) return problem.detail;
    } catch {
        // the response has no JSON body
    }
    return "Chyba při odesílání!";
}

/** Calls the administration API. Throws an Error with a message that can be shown to the user. */
export async function admApi<T = void>(path: string, method: string = "GET", body?: object | FormData): Promise<T> {
    const isFile = body instanceof FormData;
    let response: Response;
    try {
        response = await fetch(`/adm/${path}`, {
            method,
            // for FormData the browser sets the header itself
            headers: body && !isFile ? { 'Content-Type': 'application/json' } : undefined,
            body: isFile ? body : body && JSON.stringify(body),
        });
    } catch {
        throw new Error("Server není dostupný.");
    }

    if (!response.ok) throw new Error(await errorMessage(response));
    return (response.status === 204 ? undefined : await response.json()) as T;
}
