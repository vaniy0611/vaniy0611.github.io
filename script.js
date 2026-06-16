/**
 * Vani Yerranagu — Portfolio Interactions & Scroll Animations
 */

document.addEventListener("DOMContentLoaded", () => {
    // --- 1. Scroll Animations (Intersection Observer) ---
    const observerOptions = {
        root: null,
        rootMargin: "0px -10px -50px -10px",
        threshold: 0.05
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animatableElements = document.querySelectorAll(
        ".section, .project-card, .cert-card, .education-card, .experience-item, .quote-card, .stat-item, .skills-grid"
    );

    animatableElements.forEach(el => {
        el.classList.add("scroll-animate");
        scrollObserver.observe(el);
    });

    // --- 2. Dark / Light Theme Toggle ---
    const themeToggleBtn = document.getElementById("theme-toggle");
    const themeIcon = themeToggleBtn ? themeToggleBtn.querySelector("i") : null;
    
    // Check local storage or system preference
    const savedTheme = localStorage.getItem("theme");
    const systemPrefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    
    if (savedTheme === "light" || (!savedTheme && systemPrefersLight)) {
        document.body.classList.add("light-theme");
        if (themeIcon) {
            themeIcon.className = "fas fa-moon";
        }
    } else {
        document.body.classList.remove("light-theme");
        if (themeIcon) {
            themeIcon.className = "fas fa-sun";
        }
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", () => {
            document.body.classList.toggle("light-theme");
            const isLight = document.body.classList.contains("light-theme");
            localStorage.setItem("theme", isLight ? "light" : "dark");
            
            if (themeIcon) {
                themeIcon.className = isLight ? "fas fa-moon" : "fas fa-sun";
            }
            
            // Re-render chart if it exists to adapt to grid colors
            if (window.skillsChartInstance) {
                updateChartTheme(window.skillsChartInstance, isLight);
            }
        });
    }

    // --- 3. Scrollspy Navbar Highlighting ---
    const sections = document.querySelectorAll("main > section[id]");
    const navLinks = document.querySelectorAll(".nav-links a");

    window.addEventListener("scroll", () => {
        let currentSectionId = "";
        const scrollPosition = window.scrollY + 120; // offset navbar height

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute("id");
            }
        });

        navLinks.forEach(link => {
            link.classList.remove("active");
            const href = link.getAttribute("href");
            if (href.startsWith("#")) {
                if (href === `#${currentSectionId}`) {
                    link.classList.add("active");
                }
            } else if (href.includes("#")) {
                const parts = href.split("#");
                if (parts[1] === currentSectionId) {
                    link.classList.add("active");
                }
            }
        });
    });

    // --- 4. Mobile Menu Hamburger Toggle ---
    const mobileMenuBtn = document.getElementById("mobile-menu-toggle");
    const navMenu = document.querySelector(".nav-links");

    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener("click", () => {
            navMenu.classList.toggle("active");
            mobileMenuBtn.classList.toggle("active");
            const icon = mobileMenuBtn.querySelector("i");
            if (icon) {
                icon.className = navMenu.classList.contains("active") ? "fas fa-times" : "fas fa-bars";
            }
        });

        // Close menu on navlink click
        navLinks.forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("active");
                mobileMenuBtn.classList.remove("active");
                const icon = mobileMenuBtn.querySelector("i");
                if (icon) {
                    icon.className = "fas fa-bars";
                }
            });
        });
    }

    // --- 5. Chart.js Skills Radar Chart Initialization ---
    const chartCanvas = document.getElementById("skillsChart");
    if (chartCanvas && typeof Chart !== "undefined") {
        const isLight = document.body.classList.contains("light-theme");
        const chartColors = getChartColors(isLight);

        const ctx = chartCanvas.getContext("2d");
        window.skillsChartInstance = new Chart(ctx, {
            type: "radar",
            data: {
                labels: [
                    "Database Administration",
                    "Performance Tuning",
                    "Azure Cloud SQL",
                    "Business Analysis",
                    "PowerShell Automation",
                    "ITIL & Operations"
                ],
                datasets: [{
                    label: "Proficiency Level (%)",
                    data: [95, 90, 85, 88, 80, 90],
                    backgroundColor: chartColors.bgColor,
                    borderColor: chartColors.borderColor,
                    pointBackgroundColor: chartColors.pointColor,
                    pointBorderColor: "#fff",
                    pointHoverBackgroundColor: "#fff",
                    pointHoverBorderColor: chartColors.borderColor,
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        angleLines: {
                            color: chartColors.gridColor
                        },
                        grid: {
                            color: chartColors.gridColor
                        },
                        pointLabels: {
                            color: chartColors.labelColor,
                            font: {
                                family: "'Inter', sans-serif",
                                size: 11,
                                weight: 600
                            }
                        },
                        ticks: {
                            color: chartColors.tickColor,
                            backdropColor: "transparent",
                            font: {
                                size: 10
                            },
                            stepSize: 20
                        },
                        suggestedMin: 20,
                        suggestedMax: 100
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return ` ${context.label}: ${context.raw}%`;
                            }
                        }
                    }
                }
            }
        });
    }

    function getChartColors(isLight) {
        return {
            bgColor: isLight ? "rgba(129, 140, 248, 0.2)" : "rgba(56, 189, 248, 0.2)",
            borderColor: isLight ? "#818cf8" : "#38bdf8",
            pointColor: isLight ? "#818cf8" : "#34d399",
            gridColor: isLight ? "rgba(0, 0, 0, 0.08)" : "rgba(255, 255, 255, 0.08)",
            labelColor: isLight ? "#1f2937" : "#e2e8f0",
            tickColor: isLight ? "#6b7280" : "rgba(253, 253, 253, 0.4)"
        };
    }

    function updateChartTheme(chart, isLight) {
        const colors = getChartColors(isLight);
        chart.data.datasets[0].backgroundColor = colors.bgColor;
        chart.data.datasets[0].borderColor = colors.borderColor;
        chart.data.datasets[0].pointBackgroundColor = colors.pointColor;
        chart.data.datasets[0].pointHoverBorderColor = colors.borderColor;
        
        chart.options.scales.r.angleLines.color = colors.gridColor;
        chart.options.scales.r.grid.color = colors.gridColor;
        chart.options.scales.r.pointLabels.color = colors.labelColor;
        chart.options.scales.r.ticks.color = colors.tickColor;
        
        chart.update();
    }
});
