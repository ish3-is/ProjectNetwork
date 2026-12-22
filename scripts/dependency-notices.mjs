import fs from "node:fs";
const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
const list = [],
  notices = [];
for (const dir of Object.keys(lock.packages).filter((x) =>
  x.startsWith("node_modules/"),
)) {
  if (!fs.existsSync(dir + "/package.json")) continue;
  const p = JSON.parse(fs.readFileSync(dir + "/package.json", "utf8"));
  list.push({
    name: p.name,
    version: p.version,
    license: p.license || "See package notices",
  });
  const name = fs
    .readdirSync(dir)
    .find((x) => /^licen[sc]e(?:[-.](?:md|txt|mit))?$/i.test(x));
  if (name)
    notices.push(
      `${p.name} ${p.version}\n${fs.readFileSync(dir + "/" + name, "utf8")}\n`,
    );
}
list.sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(
  "DEPENDENCY-LICENSES.json",
  JSON.stringify(list, null, 2) + "\n",
);
fs.mkdirSync("public/licenses", { recursive: true });
fs.writeFileSync(
  "public/licenses/dependencies.txt",
  notices.join("\n----------\n"),
);
console.log(
  `${list.length} installed packages inventoried; ${notices.length} license texts retained.`,
);
