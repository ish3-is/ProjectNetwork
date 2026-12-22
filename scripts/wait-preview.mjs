for (let i = 0; i < 40; i++) {
  try {
    const r = await fetch("http://127.0.0.1:4173/ProjectNetwork/");
    if (r.ok) process.exit(0);
  } catch {}
  await new Promise((r) => setTimeout(r, 250));
}
throw Error("Preview did not become ready");
