export function applySceneTheme(scene, theme, id) {
  const dark = theme === "dark" || id === "prism",
    glass = ["dilution", "solubility", "precipitation", "acid"].includes(id),
    geo = ["earthquake", "plates", "volcano"].includes(id),
    bg = dark
      ? "#101a23"
      : glass
        ? "#49616e"
        : geo
          ? "#cadce4"
          : ["cell", "molecule", "moon"].includes(id)
            ? "#203448"
            : "#edf0e9";
  scene.background?.set?.(bg);
  scene.fog?.color?.set?.(bg);
  const floor = scene.getObjectByName("studio-floor");
  if (floor && !floor.material.map)
    floor.material.color.set(
      dark ? "#14222b" : glass ? "#506977" : geo ? "#8b9fa6" : "#d2dcd9",
    );
  const grid = scene.getObjectByName("studio-grid");
  if (["moon", "cylinder-net"].includes(id) && floor) floor.visible = false;
  if (grid && (geo || id === "prism" || ["moon", "cylinder-net"].includes(id)))
    grid.visible = false;
  if (grid) grid.material.opacity = dark ? 0.22 : 0.32;
}
