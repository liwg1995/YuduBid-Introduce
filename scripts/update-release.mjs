import { readFile, writeFile } from "node:fs/promises";

const destination = new URL("../public/release.json", import.meta.url);
const providers = [
  { url: "https://api.gitcode.com/api/v5/repos/oleime/YuduBid/releases/latest", gitcode: true, token: process.env.GITCODE_TOKEN },
  { url: "https://api.github.com/repos/liwg1995/YuduBid/releases/latest", gitcode: false, token: process.env.GITHUB_TOKEN || process.env.GH_TOKEN }
];
let updated = false;
for (const provider of providers) {
  try {
    const headers = { Accept: "application/json" };
    if (provider.token) headers.Authorization = `Bearer ${provider.token}`;
    const response = await fetch(provider.url, { headers, signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("Release service unavailable");
    const data = await response.json();
    const snapshot = {
      tag_name: data.tag_name,
      published_at: provider.gitcode ? data.created_at : data.published_at,
      html_url: provider.gitcode ? "https://gitcode.com/oleime/YuduBid/releases" : data.html_url,
      assets: data.assets.filter((asset) => !provider.gitcode || asset.type === "attach")
        .map(({ name, browser_download_url, size }) => ({ name, browser_download_url, size: size ?? 0 }))
    };
    if (!snapshot.tag_name || !Number.isFinite(Date.parse(snapshot.published_at))
      || !snapshot.html_url || !snapshot.assets.some((asset) => /\.(exe|dmg)$/i.test(asset.name))) throw new Error("Invalid release");
    await writeFile(destination, JSON.stringify(snapshot, null, 2) + "\n");
    console.log("Updated release snapshot from " + (provider.gitcode ? "GitCode." : "GitHub."));
    updated = true;
    break;
  } catch {
    // Try the alternate provider before retaining the last verified snapshot.
  }
}
if (!updated) {
  const existing = JSON.parse(await readFile(destination, "utf8"));
  if (!existing.tag_name || !Array.isArray(existing.assets)) throw new Error("Missing valid release snapshot");
  console.log("Release services unavailable. Keeping the last verified release snapshot.");
}
