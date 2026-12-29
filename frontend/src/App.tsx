import React, { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import MainPage from "./components/MainPage";
import CategoryPage from "./components/CategoryPage";
import ContactPage from "./components/ContactPage";
import "./styles.css"
import ErrorPage from "./components/ErrorPage";
import Footer from "./components/Footer";
import NavBar from "./components/NavBar";
import { countSiteView } from "./visits";

// Downloaded only when /admin is opened, visitors do not need it.
const AdminPage = lazy(() => import("./components/admin/AdminPage"));

function App() {
    const [categoryData, setCategoryData] = useState<Record<string, any>[]>([]);
    const [projectData, setProjectData] = useState<Record<string, any>[]>([]);

    function fetchCategories() {
        fetch("/api/Categories", {
            method: 'GET',
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(json => {
                setCategoryData(json);
            })
            .catch(error => {
                window.alert(error);
            });
    }

    function fetchProjects() {
        fetch("/api/Projects", {
            method: 'GET',

        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(json => {
                setProjectData(json);
            })
            .catch(error => {
                window.alert(error);
            });
    }

    function fetchData() {
        fetchCategories();
        fetchProjects();
    }

    useEffect(fetchData, []);

    // Moving between pages does not load the application again, so one opening of the site is one view.
    useEffect(() => {
        if (!/^\/admin(\/|$)/i.test(window.location.pathname)) countSiteView();
    }, []);

    return (
        <Router>
            <NavBar/>
            <Routes>
                <Route path="/" element={<MainPage categories={categoryData}/>}/>
                <Route path="/category/:categoryName"
                       element={<CategoryPage categories={categoryData} projects={projectData}/>}/>
                <Route path="/contact" element={<ContactPage/>}/>
                <Route path="/admin" element={<Suspense><AdminPage onDataChange={fetchData}/></Suspense>}/>
                <Route path="*" element={<ErrorPage/>}/>
            </Routes>
            <Footer/>
        </Router>
    );
}

export default App;