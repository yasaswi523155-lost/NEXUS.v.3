(() => {
  "use strict";

  const root = document.getElementById("nexus-tour");
  const dialog = root && root.querySelector(".nexus-tour-dialog");
  if (!root || !dialog) return;

  const steps = [
    {
      target: ".topbar",
      title: "Welcome to NEXUS",
      copy: "This is your road-safety dashboard. The badges at the top show whether the API, sensor feed, and local storage are connected."
    },
    {
      target: ".meter-panel",
      title: "Road risk gauge",
      copy: "The gauge stays at NOT STARTED until a configured hazard is detected. It is a local safety indicator, not an accident probability."
    },
    {
      target: ".camera-panel",
      title: "Driver monitoring",
      copy: "Drowsiness checks start only when you choose Start Webcam. Camera access requires permission, and analysis runs locally."
    },
    {
      target: ".metrics-grid",
      title: "Sensors and vehicle status",
      copy: "These cards show object distance, light, driver state, motion, and saved event counts. Demo readings are labeled simulated; they are not live hardware measurements."
    },
    {
      target: ".accident-system-panel",
      title: "Accident risk map",
      copy: "The map shows accident locations and nearby risk zones. Red demo markers are previews, not verified accident records, and are excluded from live GPS warnings."
    },
    {
      target: ".map-primary-controls",
      title: "GPS and location search",
      copy: "Start GPS to request a fresh browser location, or search for a place. GPS tracking runs while this page is open; live driving alerts require verified locations and posted speed limits."
    },
    {
      target: "#nexus-chat-fab",
      title: "Ask the NEXUS assistant",
      copy: "Open the assistant anytime to ask about risk, sensors, or camera status. You can end this tour now, or continue through the dashboard steps."
    }
  ];

  let index = 0;
  let activeTarget = null;
  let previousFocus = null;

  function positionDialog(target) {
    const rect = target.getBoundingClientRect();
    const dialogRect = dialog.getBoundingClientRect();
    const margin = 12;
    const x = Math.max(margin, Math.min(
      rect.left + rect.width / 2 - dialogRect.width / 2,
      window.innerWidth - dialogRect.width - margin
    ));
    const below = rect.bottom + dialogRect.height + 16 <= window.innerHeight;
    const y = below
      ? rect.bottom + 14
      : Math.max(margin, rect.top - dialogRect.height - 14);
    dialog.style.left = `${x}px`;
    dialog.style.top = `${y}px`;
  }

  function showStep(nextIndex) {
    index = nextIndex;
    const step = steps[index];
    const target = document.querySelector(step.target);
    if (!target) {
      finishTour();
      return;
    }

    activeTarget?.classList.remove("nexus-tour-target");
    activeTarget = target;
    activeTarget.classList.add("nexus-tour-target");
    root.hidden = false;
    document.getElementById("nexus-tour-title").textContent = step.title;
    document.getElementById("nexus-tour-copy").textContent = step.copy;
    document.getElementById("nexus-tour-progress").textContent = `${index + 1} / ${steps.length}`;
    document.getElementById("nexus-tour-back").disabled = index === 0;
    document.getElementById("nexus-tour-next").textContent =
      index === steps.length - 1 ? "Finish" : "Next";
    activeTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" });
    window.requestAnimationFrame(() => {
      positionDialog(activeTarget);
      document.getElementById("nexus-tour-next").focus();
    });
  }

  function finishTour() {
    activeTarget?.classList.remove("nexus-tour-target");
    activeTarget = null;
    root.hidden = true;
    previousFocus?.focus?.();
  }

  function startTour() {
    if (!root.hidden) return;
    previousFocus = document.activeElement;
    showStep(0);
  }

  document.getElementById("nexus-tour-next").addEventListener("click", () => {
    if (index === steps.length - 1) finishTour();
    else showStep(index + 1);
  });
  document.getElementById("nexus-tour-back").addEventListener("click", () => {
    if (index > 0) showStep(index - 1);
  });
  document.getElementById("nexus-tour-end").addEventListener("click", finishTour);
  document.addEventListener("keydown", (event) => {
    if (root.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      finishTour();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      document.getElementById("nexus-tour-next").click();
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      document.getElementById("nexus-tour-back").click();
    }
  });
  window.addEventListener("resize", () => {
    if (!root.hidden && activeTarget) positionDialog(activeTarget);
  });
  window.addEventListener("nexus:intro-complete", startTour, { once: true });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) startTour();
  });

  if (document.querySelector("[data-nexus-intro]")?.hidden) startTour();
})();
