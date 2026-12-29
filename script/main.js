const community = document.getElementById("community");
const menu = document.getElementById("base-menu");
// 两个首页共用站点根目录下的素材和手册，兼容 GitHub Pages 项目路径。
const homeRoot = new URL("../", document.currentScript.src);
const english = document.documentElement.lang === "en";
const label = entry => english && entry.en ? entry.en : entry.name;

// 仅在手动切换语言时传递背景，普通访问仍随机选图。
const backgrounds = ["none", "air", "dark", "light", "fire", "earth", "water"];
const current = new URL(location.href);
const previousArt = current.searchParams.get("homeArt");
const preferenceKey = "eraofarcane.home-language";
let preferredLanguage;
try { preferredLanguage = localStorage.getItem(preferenceKey); } catch {}

if (backgrounds.includes(previousArt)) {
    current.searchParams.delete("homeArt");
    history.replaceState(history.state, "", current);
    try { localStorage.setItem(preferenceKey, document.documentElement.lang); } catch {}
} else if (!english && preferredLanguage === "en") {
    location.replace(new URL("en/" + current.search + current.hash, homeRoot));
}

const background = backgrounds.includes(previousArt)
    ? previousArt : backgrounds[Math.floor(Math.random() * backgrounds.length)];
document.querySelector(".language a").addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const destination = new URL(event.currentTarget.href);
    destination.searchParams.set("homeArt", background);
    location.assign(destination);
});
document.body.style.setProperty("--home-art", `url("${new URL(`images/${background}.webp`, homeRoot).href}")`);

function makeLink(entry) {
    const link = document.createElement("a");
    link.href = new URL(entry.href, homeRoot).href;
    link.textContent = label(entry);
    if (link.origin !== location.origin) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    }
    return link;
}

for (const entry of configs) {
    if (entry.links) {
        const details = document.createElement("details");
        details.className = "tools-menu";
        const summary = document.createElement("summary");
        summary.textContent = label(entry);
        const links = document.createElement("div");
        links.className = "tools-links";
        links.append(...entry.links.map(makeLink));
        details.append(summary, links);
        menu.append(details);
    } else {
        const element = entry.href ? makeLink(entry) : document.createElement(entry.action === "play" ? "a" : "button");
        element.className = "menu-link";
        element.textContent = label(entry);
        if (entry.action === "play") bindGameLink(element);
        if (entry.action === "community") {
            element.type = "button";
            element.setAttribute("aria-haspopup", "dialog");
            element.addEventListener("click", () => community.showModal());
        }
        menu.append(element);
    }
}
const tools = menu.querySelector("details");
document.addEventListener("click", (event) => {
    if (!tools.contains(event.target)) tools.open = false;
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && tools.open) {
        tools.open = false;
        tools.querySelector("summary").focus();
    }
});
document.getElementById("close-community").addEventListener("click", () => community.close());
community.addEventListener("click", (event) => {
    if (event.target === community) {
        const bounds = community.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) community.close();
    }
});
