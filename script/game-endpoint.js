// 与桌面客户端共用地址清单和 Ed25519 公钥。
const endpointSource = "https://raw.githubusercontent.com/Yifeeeeei/EraOfArcaneEndpoints/main/server.json";
const endpointKey = "MCowBQYDK2VwAyEAzYv7stZDDCiqrNeWDzf9WQk9dm44s4l+EFnh/KuTULA=";
const endpointCache = "eraofarcane.game-endpoint";

async function verifyEndpoint(raw) {
    const { version, url, signature } = JSON.parse(raw);
    if (!Number.isSafeInteger(version) || version < 1 || !url.startsWith("https://") || new URL(url).origin !== url) {
        throw new Error("Invalid game endpoint");
    }
    const decode = text => Uint8Array.from(atob(text), char => char.charCodeAt(0));
    const key = await crypto.subtle.importKey("spki", decode(endpointKey), "Ed25519", false, ["verify"]);
    const message = new TextEncoder().encode(JSON.stringify({ version, url }));
    if (!await crypto.subtle.verify("Ed25519", key, decode(signature), message)) {
        throw new Error("Invalid game endpoint signature");
    }
    return { version, url };
}

function bindGameLink(link) {
    // 首次访问、离线或旧浏览器无法验签时，仍可使用已知的游戏入口。
    link.href = "https://44.215.189.253/";
    let version = 0;
    async function use(raw) {
        const next = await verifyEndpoint(raw);
        if (next.version <= version) return;
        version = next.version;
        link.href = next.url;
        try { localStorage.setItem(endpointCache, raw); } catch {}
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const update = fetch(endpointSource, { signal: controller.signal, redirect: "error", cache: "no-cache" })
        .then(response => {
            if (!response.ok) throw new Error("Game endpoint unavailable");
            return response.text();
        })
        .then(use)
        .catch(() => {})
        .finally(() => clearTimeout(timer));
    try { use(localStorage.getItem(endpointCache)).catch(() => {}); } catch {}
    link.addEventListener("click", async event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        await update;
        location.assign(link.href);
    });
}
