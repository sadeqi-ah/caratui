/** Runs before the first paint, so a dark page never flashes white. */
export const themeScript = `(()=>{let t;try{t=localStorage.getItem("theme")}catch{}
if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark")})()`
