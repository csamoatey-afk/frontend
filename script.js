// Route Search

const searchForm = document.getElementById("routeSearchForm");

if (searchForm) {

    searchForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const origin = document.getElementById("origin").value.trim();

        const destination = document.getElementById("destination").value.trim();

        if (!origin || !destination) {

            alert("Please enter both your starting point and destination.");

            return;

        }

        if (origin.toLowerCase() === destination.toLowerCase()) {

            alert("Your starting point and destination cannot be the same.");

            return;

        }

        const searchParams = new URLSearchParams({
            origin: origin,
            destination: destination
        });

        window.location.href = `routes.html?${searchParams.toString()}`;

    });

}

// Mobile Navigation

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function() {

        navLinks.classList.toggle("show");

        const isExpanded = navLinks.classList.contains("show");

        menuToggle.setAttribute("aria-expanded", isExpanded);

        menuToggle.textContent = isExpanded ? "✕" : "☰";

    });

}

// =================================
// ROUTES & FARES FUNCTIONALITY
// =================================


// Sample route data

const defaultRoutes = [

    {
        id: 1,
        origin: "Circle",
        destination: "Legon",
        mode: "Tro-Tro",
        fare: 15,
        time: 45,
        congestion: "Heavy traffic during morning peak hours"
    },

    {
        id: 2,
        origin: "Kaneshie",
        destination: "Osu",
        mode: "Shared Taxi",
        fare: 20,
        time: 35,
        congestion: "Moderate congestion"
    },

    {
        id: 3,
        origin: "Madina",
        destination: "Accra Central",
        mode: "Bus",
        fare: 12,
        time: 50,
        congestion: "Heavy congestion during evening hours"
    },

    {
        id: 4,
        origin: "Circle",
        destination: "Madina",
        mode: "Tro-Tro",
        fare: 10,
        time: 30,
        congestion: "Moderate traffic"
    },

    {
        id: 5,
        origin: "Legon",
        destination: "Osu",
        mode: "Shared Taxi",
        fare: 25,
        time: 40,
        congestion: "Occasional traffic delays"
    },

    {
        id: 6,
        origin: "Achimota",
        destination: "Circle",
        mode: "Bus",
        fare: 12,
        time: 35,
        congestion: "Heavy traffic during peak hours"
    }

];

// Load routes from localStorage or initialize default routes

let routes = JSON.parse(
    localStorage.getItem("routewiseRoutes")
) || defaultRoutes.map(route => ({
    ...route,
    status: "Approved"
}));

// Save routes to localStorage

function saveRoutes() {

    localStorage.setItem(
        "routewiseRoutes",
        JSON.stringify(routes)
    );

}

// Initialize storage if empty

if (!localStorage.getItem("routewiseRoutes")) {
    saveRoutes();
}


// Get HTML elements

const routeContainer = document.getElementById("routeContainer");

const searchOrigin = document.getElementById("searchOrigin");

const searchDestination = document.getElementById("searchDestination");

const transportMode = document.getElementById("transportMode");

const maxFare = document.getElementById("maxFare");

const searchButton = document.getElementById("searchRoutes");

const resetButton = document.getElementById("resetFilters");


// Display routes

function displayRoutes(routeList) {

    if (!routeContainer) return;

    routeContainer.innerHTML = "";

    document.getElementById("routeCount").textContent =
        `${routeList.length} route(s) found`;

    document.getElementById("noRoutes").hidden =
        routeList.length !== 0;


    routeList.forEach(route => {

        const card = document.createElement("div");

        card.className = "route-card";

        const title = document.createElement("h3");
        title.textContent = `${route.origin} → ${route.destination}`;

        const mode = document.createElement("span");
        mode.className = "route-mode";
        mode.textContent = route.mode;

        const details = document.createElement("div");
        details.className = "route-details";

        const fare = document.createElement("p");
        fare.textContent = `Estimated Fare: GH₵ ${route.fare}`;

        const time = document.createElement("p");
        time.textContent = `Travel Time: ${route.time} minutes`;

        const congestion = document.createElement("p");
        congestion.textContent = `Peak-hour information: ${route.congestion}`;

        details.append(fare, time, congestion);

        const saveButton = document.createElement("button");

        saveButton.className = "save-route-btn";

        saveButton.textContent = "☆ Save Route";

        saveButton.addEventListener("click", function() {

            saveFavouriteRoute(route);

        });

        card.append(title, mode, details, saveButton);

        routeContainer.appendChild(card);

        });

}


// Search and filter routes

function filterRoutes() {

    const origin = searchOrigin.value.trim().toLowerCase();

    const destination = searchDestination.value.trim().toLowerCase();

    const mode = transportMode.value;

    const fareLimit = maxFare.value === ""
        ? null
        : Number(maxFare.value);


    const filteredRoutes = routes.filter(route => {

        if (route.status !== "Approved") {
            return false;
        }

        const matchesOrigin =
            route.origin.toLowerCase().includes(origin);

        const matchesDestination =
            route.destination.toLowerCase().includes(destination);

        const matchesMode =
            !mode || route.mode === mode;

        const matchesFare =
            fareLimit === null || route.fare <= fareLimit;


        return matchesOrigin &&
            matchesDestination &&
            matchesMode &&
            matchesFare;

    });


    displayRoutes(filteredRoutes);

}


// Search button

if (searchButton) {

    searchButton.addEventListener("click", filterRoutes);

}


// Reset filters

if (resetButton) {

    resetButton.addEventListener("click", function() {

        searchOrigin.value = "";
        searchDestination.value = "";
        transportMode.value = "";
        maxFare.value = "";

        displayRoutes(
            routes.filter(route => route.status === "Approved")
        );

    });

}


// Read search information from homepage

if (routeContainer) {

    const params = new URLSearchParams(window.location.search);

    searchOrigin.value = params.get("origin") || "";

    searchDestination.value = params.get("destination") || "";

    displayRoutes(
    routes.filter(route => route.status === "Approved")
);

    if (params.has("origin") || params.has("destination")) {
        filterRoutes();
    }

}


// Add new route

const addRouteForm = document.getElementById("addRouteForm");

if (addRouteForm) {

    addRouteForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const newRoute = {

            id: Date.now(),

            origin: document.getElementById("newOrigin").value.trim(),

            destination: document.getElementById("newDestination").value.trim(),

            mode: document.getElementById("newMode").value,

            fare: Number(document.getElementById("newFare").value),

            time: Number(document.getElementById("newTime").value),

            congestion: document.getElementById("newCongestion").value.trim()

        };


        if (newRoute.origin.toLowerCase() ===
            newRoute.destination.toLowerCase()) {

            alert("Origin and destination cannot be the same.");

            return;

        }


        newRoute.status = "Pending";

        routes.push(newRoute);

        saveRoutes();

        displayRoutes(
            routes.filter(route => route.status === "Approved")
        );

        addRouteForm.reset();

        document.getElementById("formMessage").textContent =
            "Route added successfully!";

    });

}


// Show Add Route section

const showAddRoute = document.getElementById("showAddRoute");

if (showAddRoute) {

    showAddRoute.addEventListener("click", function() {

        document.getElementById("addRouteSection")
            .scrollIntoView({ behavior: "smooth" });

    });

}

// =================================
// LIVE DELAY REPORTS
// =================================

// Sample delay reports

const sampleDelays = [

    {
        id: 1,
        origin: "Circle",
        destination: "Legon",
        mode: "Tro-Tro",
        severity: "Heavy",
        description: "Heavy traffic around the University of Ghana junction.",
        time: new Date().toISOString()
    },

    {
        id: 2,
        origin: "Madina",
        destination: "Accra Central",
        mode: "Bus",
        severity: "Moderate",
        description: "Moderate traffic around 37 Military Hospital.",
        time: new Date(Date.now() - 3600000).toISOString()
    },

    {
        id: 3,
        origin: "Kaneshie",
        destination: "Osu",
        mode: "Shared Taxi",
        severity: "Light",
        description: "Movement is relatively smooth.",
        time: new Date(Date.now() - 7200000).toISOString()
    }

];


// Load saved reports or use sample reports

let delayReports = JSON.parse(
    localStorage.getItem("routewiseDelays")
) || sampleDelays;


function saveDelayReports() {

    localStorage.setItem(
        "routewiseDelays",
        JSON.stringify(delayReports)
    );

}


// Display delay reports

function displayDelayReports(reports) {

    const container = document.getElementById("delayContainer");

    if (!container) return;

    container.innerHTML = "";

    document.getElementById("noDelayReports").hidden =
        reports.length !== 0;


    reports.forEach(report => {

        const card = document.createElement("div");

        card.className = "delay-card";

        const heading = document.createElement("h3");
        heading.textContent =
            `${report.origin} → ${report.destination}`;

        const badge = document.createElement("span");
        badge.className =
            `severity ${report.severity.toLowerCase()}`;

        badge.textContent = `${report.severity} Delay`;

        const mode = document.createElement("p");
        mode.textContent = `Transport: ${report.mode}`;

        const description = document.createElement("p");
        description.textContent = report.description;

        const timestamp = document.createElement("p");
        timestamp.className = "report-time";

        timestamp.textContent =
            `Reported: ${new Date(report.time).toLocaleString()}`;

        card.append(
            heading,
            badge,
            mode,
            description,
            timestamp
        );

        container.appendChild(card);

    });

    updateDelayStatistics();

}


// Update statistics

function updateDelayStatistics() {

    const total = document.getElementById("totalReports");

    if (!total) return;

    total.textContent = delayReports.length;

    document.getElementById("heavyReports").textContent =
        delayReports.filter(r => r.severity === "Heavy").length;

    document.getElementById("moderateReports").textContent =
        delayReports.filter(r => r.severity === "Moderate").length;

}


// Submit a new delay report

const delayForm = document.getElementById("delayForm");

if (delayForm) {

    delayForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const newReport = {

            id: Date.now(),

            origin: document.getElementById("delayOrigin").value.trim(),

            destination: document.getElementById("delayDestination").value.trim(),

            mode: document.getElementById("delayMode").value,

            severity: document.getElementById("delaySeverity").value,

            description: document.getElementById("delayDescription").value.trim(),

            time: new Date().toISOString()

        };


        if (
            newReport.origin.toLowerCase() ===
            newReport.destination.toLowerCase()
        ) {

            alert("Origin and destination cannot be the same.");

            return;

        }


        delayReports.unshift(newReport);

        saveDelayReports();

        displayDelayReports(delayReports);

        delayForm.reset();

        document.getElementById("delayMessage").textContent =
            "Your delay report has been submitted successfully!";

    });

}


// Search and filter reports

function filterDelayReports() {

    const search = document.getElementById("delaySearch")
        .value.toLowerCase();

    const severity = document.getElementById("severityFilter").value;


    const filtered = delayReports.filter(report => {

        const matchesLocation =
            report.origin.toLowerCase().includes(search) ||
            report.destination.toLowerCase().includes(search);

        const matchesSeverity =
            !severity || report.severity === severity;

        return matchesLocation && matchesSeverity;

    });


    displayDelayReports(filtered);

}


// Search events

const delaySearch = document.getElementById("delaySearch");

const severityFilter = document.getElementById("severityFilter");

if (delaySearch) {
    delaySearch.addEventListener("input", filterDelayReports);
}

if (severityFilter) {
    severityFilter.addEventListener("change", filterDelayReports);
}


// Initialize delay reports

if (document.getElementById("delayContainer")) {

    if (!localStorage.getItem("routewiseDelays")) {
        saveDelayReports();
    }

    displayDelayReports(delayReports);

}

// =================================
// COMMUTER SAFETY GUIDE
// =================================


// Safety guide information

const safetyGuides = [

    {
        id: 1,
        title: "Safe Boarding Practices",
        category: "Boarding Safety",
        description: "Wait for the vehicle to stop completely before boarding. Avoid rushing into moving vehicles."
    },

    {
        id: 2,
        title: "Protecting Your Belongings",
        category: "Personal Security",
        description: "Keep your phone, wallet and other valuables secure. Remain alert in crowded vehicles."
    },

    {
        id: 3,
        title: "Understanding Transport Fares",
        category: "Fare & Payment",
        description: "Confirm the expected fare before beginning your journey and prepare the correct change where possible."
    },

    {
        id: 4,
        title: "Guidance for First-Time Riders",
        category: "First-Time Riders",
        description: "Ask reliable transport staff about your destination and confirm the route before boarding."
    },

    {
        id: 5,
        title: "Avoiding Roadside Accidents",
        category: "Boarding Safety",
        description: "Use designated loading points and avoid standing too close to moving traffic."
    },

    {
        id: 6,
        title: "Keeping Your Phone Secure",
        category: "Personal Security",
        description: "Avoid displaying expensive devices unnecessarily, especially near open vehicle windows."
    },

    {
        id: 7,
        title: "Handling Fare Disagreements",
        category: "Fare & Payment",
        description: "Discuss fare differences calmly and respectfully with the driver or transport operator."
    },

    {
        id: 8,
        title: "Planning an Unfamiliar Journey",
        category: "First-Time Riders",
        description: "Check your destination, route and estimated travel time before leaving home."
    }

];


// Load bookmarks

let bookmarkedGuides = JSON.parse(
    localStorage.getItem("routewiseBookmarks")
) || [];

let showingBookmarks = false;


// Display guides

function displayGuides(guides) {

    const container = document.getElementById("guideContainer");

    if (!container) return;

    container.innerHTML = "";

    document.getElementById("noGuides").hidden =
        guides.length !== 0;


    guides.forEach(guide => {

        const isBookmarked =
            bookmarkedGuides.includes(guide.id);

        const card = document.createElement("div");

        card.className = "guide-card";

        const category = document.createElement("span");

        category.className = "guide-category";

        category.textContent = guide.category;

        const heading = document.createElement("h3");

        heading.textContent = guide.title;

        const description = document.createElement("p");

        description.textContent = guide.description;

        const button = document.createElement("button");

        button.className = "bookmark-btn";

        button.textContent = isBookmarked
            ? "★ Bookmarked"
            : "☆ Bookmark";

        button.addEventListener("click", function() {

            toggleBookmark(guide.id);

        });

        card.append(
            category,
            heading,
            description,
            button
        );

        container.appendChild(card);

    });

}


// Bookmark functionality

function toggleBookmark(id) {

    if (bookmarkedGuides.includes(id)) {

        bookmarkedGuides = bookmarkedGuides.filter(
            guideId => guideId !== id
        );

    } else {

        bookmarkedGuides.push(id);

    }


    localStorage.setItem(
        "routewiseBookmarks",
        JSON.stringify(bookmarkedGuides)
    );


    filterGuides();

}


// Search and filter guides

function filterGuides() {

    const searchInput = document.getElementById("guideSearch");

    const categoryInput = document.getElementById("guideCategory");

    if (!searchInput || !categoryInput) return;


    const search = searchInput.value.toLowerCase();

    const category = categoryInput.value;


    const availableGuides = JSON.parse(
        localStorage.getItem("routewiseGuides")
    ) || safetyGuides;

    let filtered = availableGuides.filter(guide => {

        const matchesSearch =
            guide.title.toLowerCase().includes(search) ||
            guide.description.toLowerCase().includes(search);

        const matchesCategory =
            !category || guide.category === category;

        const matchesBookmark =
            !showingBookmarks ||
            bookmarkedGuides.includes(guide.id);


        return matchesSearch &&
            matchesCategory &&
            matchesBookmark;

    });


    displayGuides(filtered);

}


// Search events

const guideSearch = document.getElementById("guideSearch");

const guideCategory = document.getElementById("guideCategory");

if (guideSearch) {
    guideSearch.addEventListener("input", filterGuides);
}

if (guideCategory) {
    guideCategory.addEventListener("change", filterGuides);
}


// Show bookmarked guides

const showBookmarks = document.getElementById("showBookmarks");

if (showBookmarks) {

    showBookmarks.addEventListener("click", function() {

        showingBookmarks = !showingBookmarks;

        showBookmarks.textContent = showingBookmarks
            ? "Show All Guides"
            : "My Bookmarks";

        filterGuides();

    });

}


// Initialize safety guide

if (document.getElementById("guideContainer")) {

    const storedGuides = JSON.parse(
        localStorage.getItem("routewiseGuides")
    );

    if (!storedGuides) {
        localStorage.setItem(
            "routewiseGuides",
            JSON.stringify(safetyGuides)
        );
    }

    filterGuides();

}

// =================================
// USER REGISTRATION
// =================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const users = JSON.parse(
            localStorage.getItem("routewiseUsers")
        ) || [];

        const newUser = {

            id: Date.now(),

            name: document.getElementById("fullName").value.trim(),

            email: document.getElementById("registerEmail").value.trim().toLowerCase(),

            password: document.getElementById("registerPassword").value,

            home: document.getElementById("homeArea").value.trim(),

            work: document.getElementById("workArea").value.trim()

        };


        const existingUser = users.find(
            user => user.email === newUser.email
        );


        if (existingUser) {

            document.getElementById("registerMessage").textContent =
                "An account with this email already exists.";

            return;

        }


        users.push(newUser);

        localStorage.setItem(
            "routewiseUsers",
            JSON.stringify(users)
        );


        document.getElementById("registerMessage").textContent =
            "Registration successful! Please login.";

        registerForm.reset();

    });

}


// =================================
// USER LOGIN
// =================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const users = JSON.parse(
            localStorage.getItem("routewiseUsers")
        ) || [];


        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword").value;


        const user = users.find(
            u => u.email === email && u.password === password
        );


        if (!user) {

            document.getElementById("loginMessage").textContent =
                "Invalid email or password.";

            return;

        }


        localStorage.setItem(
            "routewiseCurrentUser",
            JSON.stringify(user)
        );


        window.location.href = "dashboard.html";

    });

}


// =================================
// CHECK AUTHENTICATION
// =================================

function getCurrentUser() {

    return JSON.parse(
        localStorage.getItem("routewiseCurrentUser")
    );

}


// =================================
// DASHBOARD
// =================================

if (document.getElementById("dashboardName")) {

    const user = getCurrentUser();

    if (!user) {

        window.location.href = "login.html";

    } else {

        document.getElementById("dashboardName").textContent = user.name;

        document.getElementById("dashboardEmail").textContent = user.email;

        document.getElementById("dashboardHome").textContent = user.home;

        document.getElementById("dashboardWork").textContent = user.work;

    }

}


// =================================
// PROFILE MANAGEMENT
// =================================

const profileForm = document.getElementById("profileForm");

if (profileForm) {

    const user = getCurrentUser();

    if (!user) {

        window.location.href = "login.html";

    } else {

        document.getElementById("profileName").value = user.name;

        document.getElementById("profileEmail").value = user.email;

        document.getElementById("profileHome").value = user.home;

        document.getElementById("profileWork").value = user.work;


        profileForm.addEventListener("submit", function(event) {

            event.preventDefault();

            const updatedUser = {

                ...user,

                name: document.getElementById("profileName").value.trim(),

                home: document.getElementById("profileHome").value.trim(),

                work: document.getElementById("profileWork").value.trim()

            };


            const users = JSON.parse(
                localStorage.getItem("routewiseUsers")
            ) || [];


            const updatedUsers = users.map(u =>
                u.id === user.id ? updatedUser : u
            );


            localStorage.setItem(
                "routewiseUsers",
                JSON.stringify(updatedUsers)
            );


            localStorage.setItem(
                "routewiseCurrentUser",
                JSON.stringify(updatedUser)
            );


            document.getElementById("profileMessage").textContent =
                "Profile updated successfully!";

        });

    }

}


// =================================
// LOGOUT
// =================================

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        localStorage.removeItem("routewiseCurrentUser");

        window.location.href = "login.html";

    });

}

// =================================
// FAVOURITE ROUTES
// =================================

function saveFavouriteRoute(route) {

    const user = getCurrentUser();

    if (!user) {

        alert("Please login to save your favourite routes.");

        window.location.href = "login.html";

        return;

    }


    let favourites = JSON.parse(
        localStorage.getItem(`favourites_${user.id}`)
    ) || [];


    const alreadySaved = favourites.some(
        item => item.id === route.id
    );


    if (alreadySaved) {

        alert("This route is already in your favourites.");

        return;

    }


    favourites.push(route);


    localStorage.setItem(
        `favourites_${user.id}`,
        JSON.stringify(favourites)
    );


    alert("Route saved successfully!");

}

// DISPLAY SAVED ROUTES

if (document.getElementById("savedRoutesContainer")) {

    const user = getCurrentUser();

    if (user) {

        const favourites = JSON.parse(
            localStorage.getItem(`favourites_${user.id}`)
        ) || [];


        const container = document.getElementById("savedRoutesContainer");

        container.innerHTML = "";


        document.getElementById("noSavedRoutes").hidden =
            favourites.length !== 0;


        favourites.forEach(route => {

            const card = document.createElement("div");

            card.className = "route-card";

            const heading = document.createElement("h3");

            heading.textContent =
                `${route.origin} → ${route.destination}`;

            const details = document.createElement("p");

            details.textContent =
                `${route.mode} | GH₵ ${route.fare} | ${route.time} minutes`;

            const removeButton = document.createElement("button");

            removeButton.className = "reset-btn";

            removeButton.textContent = "Remove";


            removeButton.addEventListener("click", function() {

                const updated = favourites.filter(
                    item => item.id !== route.id
                );

                localStorage.setItem(
                    `favourites_${user.id}`,
                    JSON.stringify(updated)
                );

                card.remove();

                if (updated.length === 0) {
                    document.getElementById("noSavedRoutes").hidden = false;
                }

            });


            card.append(heading, details, removeButton);

            container.appendChild(card);

        });

    }

}

// =================================
// ADMIN AUTHENTICATION
// =================================

const ADMIN_EMAIL = "admin@routewise.com";

const ADMIN_PASSWORD = "admin12345";

const adminLogin = document.getElementById("loginForm");

if (adminLogin) {

    adminLogin.addEventListener("submit", function(event) {

        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword").value;

        if (
            email === ADMIN_EMAIL &&
            password === ADMIN_PASSWORD
        ) {

            event.preventDefault();

            localStorage.setItem("routewiseAdmin", "true");

            window.location.href = "admin.html";

        }

    });

}


// Protect admin dashboard

if (window.location.pathname.endsWith("admin.html")) {

    if (localStorage.getItem("routewiseAdmin") !== "true") {

        window.location.href = "login.html";

    }

}


// Admin logout

const adminLogout = document.getElementById("adminLogout");

if (adminLogout) {

    adminLogout.addEventListener("click", function() {

        localStorage.removeItem("routewiseAdmin");

        window.location.href = "login.html";

    });

}

// =================================
// ADMIN ANALYTICS
// =================================

function updateAdminStatistics() {

    const routes = JSON.parse(
        localStorage.getItem("routewiseRoutes")
    ) || [];

    const delays = JSON.parse(
        localStorage.getItem("routewiseDelays")
    ) || [];

    const users = JSON.parse(
        localStorage.getItem("routewiseUsers")
    ) || [];


    document.getElementById("adminTotalRoutes").textContent =
        routes.length;

    document.getElementById("adminTotalDelays").textContent =
        delays.length;

    document.getElementById("adminTotalUsers").textContent =
        users.length;

}

// =================================
// ADMIN ROUTE MANAGEMENT
// =================================

function displayAdminRoutes() {

    const container = document.getElementById("adminRoutes");

    if (!container) return;

    const routes = JSON.parse(
        localStorage.getItem("routewiseRoutes")
    ) || [];

    container.innerHTML = "";


    routes.forEach(route => {

        const card = document.createElement("div");

        card.className = "admin-item";

        const heading = document.createElement("h3");

        heading.textContent =
            `${route.origin} → ${route.destination}`;

        const details = document.createElement("p");

        details.textContent =
            `${route.mode} | GH₵ ${route.fare} | ${route.time} minutes`;

        const status = document.createElement("p");

        status.textContent =
            `Status: ${route.status || "Pending"}`;

        const actions = document.createElement("div");

        actions.className = "admin-actions";


        const approve = document.createElement("button");

        approve.className = "approve-btn";

        approve.textContent = "Approve";

        approve.onclick = () => updateRouteStatus(route.id, "Approved");


        const edit = document.createElement("button");

        edit.className = "edit-btn";

        edit.textContent = "Edit";

        edit.onclick = () => editAdminRoute(route.id);


        const remove = document.createElement("button");

        remove.className = "delete-btn";

        remove.textContent = "Remove";

        remove.onclick = () => removeAdminRoute(route.id);


        actions.append(approve, edit, remove);

        card.append(heading, details, status, actions);

        container.appendChild(card);

    });

}


function updateRouteStatus(id, newStatus) {

    let routes = JSON.parse(
        localStorage.getItem("routewiseRoutes")
    ) || [];

    routes = routes.map(route =>

        route.id === id
            ? { ...route, status: newStatus }
            : route

    );

    saveRoutes();

    displayAdminRoutes();

    updateAdminStatistics();

}


function editAdminRoute(id) {

    let routes = JSON.parse(
        localStorage.getItem("routewiseRoutes")
    ) || [];

    const route = routes.find(r => r.id === id);

    if (!route) return;

    const newFare = prompt("Enter the corrected fare:", route.fare);

    if (newFare === null) return;

    const fare = Number(newFare);

    if (!Number.isFinite(fare) || fare <= 0) {
        alert("Enter a valid fare.");
        return;
    }

    const newTime = prompt("Enter estimated travel time:", route.time);

    if (newTime === null) return;

    const time = Number(newTime);

    if (!Number.isInteger(time) || time <= 0) {
        alert("Enter a valid travel time.");
        return;
    }

    routes = routes.map(r =>

        r.id === id
            ? { ...r, fare, time, status: "Approved" }
            : r

    );

    localStorage.setItem(
        "routewiseRoutes",
        JSON.stringify(routes)
    );

    displayAdminRoutes();

    updateAdminStatistics();

}


function removeAdminRoute(id) {

    if (!confirm("Are you sure you want to remove this route?")) {
        return;
    }

    let routes = JSON.parse(
        localStorage.getItem("routewiseRoutes")
    ) || [];

    routes = routes.filter(route => route.id !== id);

    localStorage.setItem(
        "routewiseRoutes",
        JSON.stringify(routes)
    );

    displayAdminRoutes();

    updateAdminStatistics();

}

// =================================
// ADMIN DELAY MODERATION
// =================================

function displayAdminDelays() {

    const container = document.getElementById("adminDelays");

    if (!container) return;

    const delays = JSON.parse(
        localStorage.getItem("routewiseDelays")
    ) || [];

    container.innerHTML = "";


    delays.forEach(report => {

        const card = document.createElement("div");

        card.className = "admin-item";

        const heading = document.createElement("h3");

        heading.textContent =
            `${report.origin} → ${report.destination}`;

        const description = document.createElement("p");

        description.textContent = report.description;

        const status = document.createElement("p");

        status.textContent = report.flagged
            ? "Status: Flagged for review"
            : "Status: Normal";


        const flagButton = document.createElement("button");

        flagButton.className = "flag-btn";

        flagButton.textContent = report.flagged
            ? "Remove Flag"
            : "Flag Report";


        flagButton.onclick = () => {

            let allReports = JSON.parse(
                localStorage.getItem("routewiseDelays")
            ) || [];

            allReports = allReports.map(r =>

                r.id === report.id
                    ? { ...r, flagged: !r.flagged }
                    : r

            );

            localStorage.setItem(
                "routewiseDelays",
                JSON.stringify(allReports)
            );

            displayAdminDelays();

        };


        card.append(heading, description, status, flagButton);

        container.appendChild(card);

    });

}

// =================================
// ADMIN SAFETY GUIDE MANAGEMENT
// =================================

const adminGuideForm = document.getElementById("adminGuideForm");


if (adminGuideForm) {

    adminGuideForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const guides = JSON.parse(
            localStorage.getItem("routewiseGuides")
        ) || safetyGuides;

        const newGuide = {

            id: Date.now(),

            title: document.getElementById("guideTitle").value.trim(),

            category: document.getElementById("guideCategory").value,

            description: document.getElementById("guideDescription").value.trim()

        };


        guides.push(newGuide);

        localStorage.setItem(
            "routewiseGuides",
            JSON.stringify(guides)
        );


        adminGuideForm.reset();

        displayAdminGuides();

    });

}


function displayAdminGuides() {

    const container = document.getElementById("adminGuides");

    if (!container) return;

    const guides = JSON.parse(
        localStorage.getItem("routewiseGuides")
    ) || safetyGuides;

    container.innerHTML = "";


    guides.forEach(guide => {

        const card = document.createElement("div");

        card.className = "admin-item";

        const heading = document.createElement("h3");

        heading.textContent = guide.title;

        const description = document.createElement("p");

        description.textContent = guide.description;

        const remove = document.createElement("button");

        remove.className = "delete-btn";

        remove.textContent = "Remove Guide";


        remove.onclick = () => {

            const updated = guides.filter(
                item => item.id !== guide.id
            );

            localStorage.setItem(
                "routewiseGuides",
                JSON.stringify(updated)
            );

            displayAdminGuides();

        };


        card.append(heading, description, remove);

        container.appendChild(card);

    });

}

// =================================
// INITIALIZE ADMIN DASHBOARD
// =================================

if (document.getElementById("adminRoutes")) {

    updateAdminStatistics();

    displayAdminRoutes();

    displayAdminDelays();

    displayAdminGuides();

}