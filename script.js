// 7T7 ESPORTS JavaScript

document.addEventListener("DOMContentLoaded", function () {

// Apply Form Submission
const applyForm = document.querySelector("#apply form");

if (applyForm) {
    applyForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const formData = new FormData(applyForm);

        let message = "7T7 ESPORTS - New Player Application\n\n";

        for (const [key, value] of formData.entries()) {
            message += key + ": " + value + "\n";
        }

        const email = "esportsteam7t7@gmail.com";
        const subject = encodeURIComponent("New Player Application - 7T7 ESPORTS");
        const body = encodeURIComponent(message);

        window.location.href =
            "mailto:" + email +
            "?subject=" + subject +
            "&body=" + body;
    });
}

// Smooth Navigation
document.querySelectorAll('nav a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function () {
        const target = document.querySelector(this.getAttribute("href"));

        if (target) {
            target.scrollIntoView({
                behavior: "smooth"
            });
        }
    });
});

// Footer Current Year
const footer = document.querySelector("footer");

if (footer) {
    const year = document.createElement("p");
    year.textContent = "© " + new Date().getFullYear() + " 7T7 ESPORTS";
    footer.appendChild(year);
}

});