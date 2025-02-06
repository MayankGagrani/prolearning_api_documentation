export const Logout = () => {
    sessionStorage.setItem("logout", "true");
    localStorage.clear();
    window.location.href = `https://login-dev.vitalsource.com/logout?context=prolearninghub&redirect_uri=${window.location.origin}/home?&brand=prolearninghub-dev.vitalsource.com&method=universal&auth_host=prolearninghub-dev.vitalsource.com&auth_protocol=https`;
};
