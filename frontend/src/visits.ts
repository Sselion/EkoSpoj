/** Adds one view. Sends no data about the visitor and stores nothing in the browser. */
function countView(path: string) {
    // "npm run start:remote" talks to the live site, development must not change its numbers.
    if (import.meta.env.MODE === 'remote') return;

    // A visitor must not notice when counting fails.
    fetch(`/api/Visits${path}`, { method: 'POST' }).catch(() => {});
}

export const countSiteView = () => countView('');

export const countCategoryView = (shortName: string) => countView(`/category/${encodeURIComponent(shortName)}`);
