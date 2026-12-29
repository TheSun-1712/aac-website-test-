/**
 * Route-specific GitHub Dark / Linux Terminal blueprint descriptors for AgenticBlueprintLoader.
 * Each section includes normalized viewport drag coordinates (x1, y1 -> x2, y2 in %)
 * and clean Linux commands with route context + concise realistic mock stdout.
 */

export function normalizeRoutePath(rawUrl = "") {
  const clean = String(rawUrl || "").split("?")[0].split("#")[0].trim().toLowerCase();
  if (!clean || clean === "/") return "/";
  return clean.replace(/\/+$/, "") || "/";
}

export function getBlueprintForPath(rawUrl = "") {
  const path = normalizeRoutePath(rawUrl);

  if (path === "/" || path === "/moment") {
    return {
      key: "home",
      isHome: true,
      layout: "home",
      sections: [],
    };
  }

  // Detail subpages: /projects/[id], /Achievements/[id], /News/[id], /Events/[slug]
  if (/^\/(projects|achievements|news|events)\/[^/]+$/.test(path)) {
    const seg = path.split("/")[1] || "archive";
    return {
      key: `detail-${seg}`,
      isHome: false,
      layout: "dossier",
      totalMs: 3650,
      sections: [
        {
          id: "navbar",
          label: "gateway",
          cmd: `cd /aac && systemctl status ${seg}`,
          output: `● ${seg}-service active (running) · tls ok`,
          drag: { x1: 2, y1: 2, x2: 98, y2: 13 },
        },
        {
          id: "media",
          label: "media",
          cmd: `stat /${seg}/record/media`,
          output: `mode 0644 · verified preview mounted`,
          drag: { x1: 2, y1: 15, x2: 49, y2: 97 },
        },
        {
          id: "specs",
          label: "specs",
          cmd: `sudo head -n 4 /${seg}/overview`,
          output: `status: published · fields verified`,
          drag: { x1: 51, y1: 15, x2: 98, y2: 53 },
        },
        {
          id: "links",
          label: "links",
          cmd: `which curl mailto && ls -l /${seg}/links`,
          output: `external endpoints linked · ready`,
          drag: { x1: 51, y1: 56, x2: 98, y2: 97 },
        },
      ],
    };
  }

  if (path === "/achievements") {
    return {
      key: "achievements",
      isHome: false,
      layout: "stage25d",
      totalMs: 3750,
      sections: [
        {
          id: "navbar",
          label: "gateway",
          cmd: "cd /aac && systemctl status gateway",
          output: "● active (running) · filters mounted",
          drag: { x1: 2, y1: 2, x2: 98, y2: 15 },
        },
        {
          id: "rail",
          label: "directory",
          cmd: 'grep -ri "award" /achievements | wc -l',
          output: "39 verified records indexed",
          drag: { x1: 2, y1: 17, x2: 21, y2: 97 },
        },
        {
          id: "horizon",
          label: "header",
          cmd: "sudo mount -o ro /achievements /mnt/stage",
          output: "mounted cleanly · milestones locked",
          drag: { x1: 23, y1: 17, x2: 98, y2: 40 },
        },
        {
          id: "road",
          label: "gallery",
          cmd: "ls -lh /achievements/timeline | head -n 3",
          output: "total 6 rows · competition & research wings ok",
          drag: { x1: 23, y1: 42, x2: 98, y2: 97 },
        },
      ],
    };
  }

  if (path === "/research") {
    return {
      key: "research",
      isHome: false,
      layout: "stage25d",
      totalMs: 3750,
      sections: [
        {
          id: "navbar",
          label: "gateway",
          cmd: "cd /aac && systemctl status research",
          output: "● active (running) · domain index ok",
          drag: { x1: 2, y1: 2, x2: 98, y2: 16 },
        },
        {
          id: "rail",
          label: "directory",
          cmd: "ls -la /research/domains | sort",
          output: "ai ml vision nlp healthcare listed",
          drag: { x1: 2, y1: 18, x2: 21, y2: 97 },
        },
        {
          id: "horizon",
          label: "header",
          cmd: "sudo mount -o ro /research /mnt/stage",
          output: "observatory mounted · crest online",
          drag: { x1: 23, y1: 18, x2: 98, y2: 40 },
        },
        {
          id: "road",
          label: "papers",
          cmd: "df -h /research/papers && ps -C sync",
          output: "457G available · folios synchronized",
          drag: { x1: 23, y1: 42, x2: 98, y2: 97 },
        },
      ],
    };
  }

  if (path === "/news") {
    return {
      key: "news",
      isHome: false,
      layout: "stage25d",
      totalMs: 3750,
      sections: [
        {
          id: "navbar",
          label: "gateway",
          cmd: "cd /aac && systemctl status news-feed",
          output: "● active (running) · channel open",
          drag: { x1: 2, y1: 2, x2: 98, y2: 15 },
        },
        {
          id: "rail",
          label: "dispatches",
          cmd: "tail -n 15 /var/log/news/dispatches",
          output: "15 bulletins synced · sorted newest",
          drag: { x1: 2, y1: 17, x2: 21, y2: 97 },
        },
        {
          id: "horizon",
          label: "masthead",
          cmd: "sudo mount -o ro /news /mnt/masthead",
          output: "masthead online · edition current",
          drag: { x1: 23, y1: 17, x2: 98, y2: 40 },
        },
        {
          id: "road",
          label: "articles",
          cmd: "awk '{print $1}' /news/archive | head",
          output: "articles & press releases staged",
          drag: { x1: 23, y1: 42, x2: 98, y2: 97 },
        },
      ],
    };
  }

  if (path === "/projects") {
    return {
      key: "projects",
      isHome: false,
      layout: "dome3d",
      totalMs: 3550,
      sections: [
        {
          id: "navbar",
          label: "gateway",
          cmd: "cd /aac && systemctl status projects",
          output: "● active (running) · session bound",
          drag: { x1: 2, y1: 2, x2: 98, y2: 13 },
        },
        {
          id: "filters",
          label: "filters",
          cmd: "grep -E 'ML|CV|Web|App|IoT' /projects",
          output: "5 engineering domains matched",
          drag: { x1: 2, y1: 15, x2: 98, y2: 26 },
        },
        {
          id: "dome",
          label: "gallery",
          cmd: "sudo chroot /projects /bin/render-all",
          output: "50+ builds projected · controls ok",
          drag: { x1: 2, y1: 28, x2: 98, y2: 97 },
        },
      ],
    };
  }

  if (path === "/events") {
    return {
      key: "events",
      isHome: false,
      layout: "book3d",
      totalMs: 3650,
      sections: [
        {
          id: "navbar",
          label: "gateway",
          cmd: "cd /aac && systemctl status events",
          output: "● active (running) · chronicles ready",
          drag: { x1: 2, y1: 2, x2: 98, y2: 13 },
        },
        {
          id: "filters",
          label: "search",
          cmd: "find /events -maxdepth 2 -type d",
          output: "hackathons symposiums bootcamps",
          drag: { x1: 2, y1: 15, x2: 98, y2: 33 },
        },
        {
          id: "book",
          label: "chronicle",
          cmd: "sudo /events --open-spread",
          output: "folio pages bound · gallery linked",
          drag: { x1: 5, y1: 35, x2: 95, y2: 97 },
        },
      ],
    };
  }

  if (path === "/administration") {
    return {
      key: "administration",
      isHome: false,
      layout: "admin",
      totalMs: 3750,
      sections: [
        {
          id: "navbar",
          label: "gateway",
          cmd: "cd /aac && systemctl status admin",
          output: "● active (running) · directory ok",
          drag: { x1: 2, y1: 2, x2: 98, y2: 13 },
        },
        {
          id: "sidebar",
          label: "tiers",
          cmd: "cat /administration/tiers",
          output: "instigators · advisors · core",
          drag: { x1: 2, y1: 15, x2: 19, y2: 97 },
        },
        {
          id: "crest",
          label: "header",
          cmd: "sudo id -Gn /administration",
          output: "faculty-board executive-leadership",
          drag: { x1: 21, y1: 15, x2: 98, y2: 35 },
        },
        {
          id: "tree",
          label: "org-tree",
          cmd: "tree -L 2 /administration/core",
          output: "4 domain branches · profiles ready",
          drag: { x1: 21, y1: 37, x2: 98, y2: 97 },
        },
      ],
    };
  }

  if (path === "/about") {
    return {
      key: "about",
      isHome: false,
      layout: "about",
      totalMs: 3750,
      sections: [
        {
          id: "navbar",
          label: "gateway",
          cmd: "cd /aac && systemctl status about",
          output: "● active (running) · room 3614",
          drag: { x1: 2, y1: 2, x2: 98, y2: 13 },
        },
        {
          id: "hero",
          label: "metrics",
          cmd: "uptime && uname -sr",
          output: "active since 2004 · 400+ fellows",
          drag: { x1: 2, y1: 15, x2: 98, y2: 43 },
        },
        {
          id: "domains",
          label: "domains",
          cmd: "lsusb && dmesg | grep -i labs",
          output: "5 engineering focus areas active",
          drag: { x1: 2, y1: 45, x2: 98, y2: 75 },
        },
        {
          id: "flow",
          label: "induction",
          cmd: "sudo /about --verify-stages",
          output: "stages 01..05 verified · ready",
          drag: { x1: 2, y1: 77, x2: 98, y2: 97 },
        },
      ],
    };
  }

  const routeName = path.replace("/", "") || "archive";
  return {
    key: routeName,
    isHome: false,
    layout: "directory",
    totalMs: 3500,
    sections: [
      {
        id: "navbar",
        label: "gateway",
        cmd: `cd /aac && systemctl status ${routeName}`,
        output: `● active (running) · ${routeName} online`,
        drag: { x1: 2, y1: 2, x2: 98, y2: 13 },
      },
      {
        id: "header",
        label: "filters",
        cmd: `grep -i "verified" /${routeName}`,
        output: `collection indexed · search ready`,
        drag: { x1: 2, y1: 15, x2: 98, y2: 34 },
      },
      {
        id: "grid",
        label: "catalog",
        cmd: `ls -lh /${routeName}/catalog`,
        output: `records mounted · grid ready`,
        drag: { x1: 2, y1: 36, x2: 98, y2: 97 },
      },
    ],
  };
}
