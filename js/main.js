import { AuthApi, auth } from "./firebaseClient.js";

console.log("main.js loaded ✅", window.location.href);

function wireLoginUi() {
    const btnGoogle = document.querySelector(".google-btn");
    console.log(".google-btn:", btnGoogle);

    if (btnGoogle) {
        btnGoogle.addEventListener("click", async () => {
            console.log("clicked login ✅");
            try {
                await AuthApi.signInWithGoogle();
                console.log("signInWithGoogle finished ✅");
            } catch (e) {
                console.error("signIn error ❌", e);
                alert(e?.code || e?.message || String(e));
            }
        });
    }
}

function wireLogoutUi() {
    const logoutButtons = document.querySelectorAll("[data-logout-btn]");
    logoutButtons.forEach(btn => {
        btn.addEventListener("click", async (e) => {
            e.preventDefault();
            console.log("clicked logout ✅");
            try {
                await AuthApi.signOut();
                console.log("signOut finished ✅");

                if (window.location.pathname.includes("/2-app/")) {
                    window.location.replace("../login.html");
                } else {
                    window.location.replace("./login.html");
                }
            } catch (e) {
                console.error("signOut error ❌", e);
                alert(e?.code || e?.message || String(e));
            }
        });
    });
}

wireLoginUi();
wireLogoutUi();

AuthApi.onAuthStateChanged(auth, (user) => {
    console.log("auth state:", user ? user.email : "signed out");

    const isLoginPage = window.location.pathname.includes("login.html");
    const isProtectedPage = window.location.pathname.includes("/2-app/");

    if (user && isLoginPage) {
        const loginCard = document.getElementById("loginCard");
        const alreadyLoggedInCard = document.getElementById("alreadyLoggedInCard");
        if (loginCard && alreadyLoggedInCard) {
            loginCard.style.display = "none";
            alreadyLoggedInCard.style.display = "block";
            setTimeout(() => {
                window.location.replace("./2-app/dashboard.html");
            }, 2000);
        } else {
            window.location.replace("./2-app/dashboard.html");
        }
    }

    if (!user && isProtectedPage) {
        window.location.replace("../login.html");
    }
});