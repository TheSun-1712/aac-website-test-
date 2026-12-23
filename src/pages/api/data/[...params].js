import { prisma } from "@/lib/database";
import {
  readCollection,
  addItem as jsonAddItem,
  updateItem as jsonUpdateItem,
  deleteItem as jsonDeleteItem,
} from "@/lib/jsonStore";

function getPrisma() {
  return prisma;
}

const SERVER_TABLE_CACHE = globalThis.__aacTableCache || (globalThis.__aacTableCache = new Map());
const SERVER_CACHE_TTL_MS = 60 * 1000;

function invalidateTableCache(tableKey) {
  SERVER_TABLE_CACHE.delete(tableKey);
}

// Table name mapping to Prisma models
const TABLE_MODELS = {
  news: "news",
  projects: "project",
  events: "event",
  publications: "publication",
  patents: "patent",
  books: "book",
  alumni: "alumni",
  startups: "startup",
  corecommittee: "coreCommittee",
  achievements: "achievement",
};

const getPrismaModel = (tableName) => {
  const modelName = TABLE_MODELS[tableName.toLowerCase()];
  if (!modelName) return null;
  const p = getPrisma();
  return p ? p[modelName] : null;
};

// Helper function to transform data for database
const transformDataForDB = (tableName, data) => {
  const lowerTable = tableName.toLowerCase();

  switch (lowerTable) {
    case "news":
      return {
        id: data._id || data.id,
        title: data.title,
        slug: data.slug?.current || data.slug,
        content: data._rawBody || data.body || data.content,
        rawBody: data._rawBody,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : new Date(),
        categories: data.categories,
        status: data.status || "published",
        mainImageUrl: data.mainImageUrl || data.mainImage?.asset?.url,
        mainImageAltText: data.mainImageAltText || data.mainImage?.asset?.altText,
        links: data.links ? JSON.stringify(data.links) : null,
      };

    case "projects":
      return {
        id: data._id || data.id,
        title: data.title,
        slug: data.slug?.current || data.slug || data.title,
        description: data.description,
        content: data._rawBody || data.body || data.content,
        rawBody: data._rawBody,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : new Date(),
        author: data.author,
        categories: data.categories,
        status: data.status || "active",
        names: data.names ? JSON.stringify(data.names) : null,
        mainImageUrl: data.mainImageUrl || data.mainImage?.asset?.url,
        mainImageAltText: data.mainImageAltText || data.mainImage?.asset?.altText,
        githubRepo: data.githubRepo || null,
      };

    case "events":
      return {
        id: data.id,
        title: data.event || data.title,
        slug: data.event || data.title,
        description: data.description,
        detailedDescription: data.detailedDescription,
        date: data.date,
        actualDate: data.actualDate ? new Date(data.actualDate) : null,
        location: data.location || "GRIET Campus, Hyderabad",
        organizer: data.organizer || "Advanced Academic Center",
        status: data.status || "completed",
        mainImageUrl: data.mainImageUrl || data.img,
        images: data.images ? JSON.stringify(data.images) : null,
        ctaText: data.ctaText || data.cta?.text,
        ctaLink: data.ctaLink || data.cta?.link,
        path: data.path,
      };

    case "publications":
      return {
        id: data.id || `pub-${Date.now()}`,
        title: data.title,
        abstract: data.abstract,
        publication: data.publication || data.journal,
        category: data.category,
        year: parseInt(data.year) || new Date().getFullYear(),
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : new Date(),
        authors: JSON.stringify(data.authors || []),
        image: data.image,
        downloadUrl: data.downloadUrl || data.paperLink,
        keywords: data.keywords ? JSON.stringify(data.keywords) : null,
        type: data.type || "Journal Paper",
      };

    case "patents":
      return {
        id: data.id || `patent-${Date.now()}`,
        title: data.title,
        shortTitle: data.shortTitle,
        description: data.description,
        applicationNumber: data.applicationNumber,
        patentOffice: data.patentOffice || "India",
        date: data.date ? new Date(data.date) : new Date(),
        status: data.status || "PUBLISHED ONLINE",
        category: data.category,
        color: data.color || "purple",
        inventors: JSON.stringify(data.inventors || []),
        image: data.image,
      };

    case "books":
      return {
        id: data.id || `book-${Date.now()}`,
        title: data.title,
        description: data.description,
        category: data.category,
        year: parseInt(data.year) || new Date().getFullYear(),
        cover: data.cover,
        color: data.color || "blue",
        status: data.status || "published",
        authors: JSON.stringify(data.authors || []),
      };

    case "alumni":
      return {
        id: data.Id || data.id,
        name: data.Name || data.name,
        designation: data.Designation || data.designation,
        company: data.Company || data.company,
        image: data.Image || data.image,
        graduationYear: data.graduationYear,
        department: data.department,
        status: data.status || "active",
        email: data.email,
        linkedin: data.linkedin,
        currentLocation: data.currentLocation,
        achievements: data.achievements,
        bio: data.bio,
      };

    case "startups":
      return {
        id: data.id || `startup-${Date.now()}`,
        name: data.name,
        description: data.description,
        mission: data.mission,
        category: data.category,
        color: data.color || "blue",
        status: data.status || "Active",
        establishedDate: data.establishedDate ? new Date(data.establishedDate) : new Date(),
        website: data.website,
        logo: data.logo,
        image: data.image,
        founders: JSON.stringify(data.founders || []),
      };

    case "corecommittee":
      return {
        id: data.id || `cc-${Date.now()}`,
        name: data.name,
        designation: data.designation,
        image: data.image,
        year: parseInt(data.year) || 2025,
        department: data.department,
        status: data.status || "active",
      };

    case "achievements":
      return {
        id: data.id || `achieve-${Date.now()}`,
        title: data.title,
        description: data.description,
        date: data.date ? new Date(data.date) : new Date(),
        names: JSON.stringify(data.names || []),
        images: JSON.stringify(data.images || []),
        mainImage: data.mainImage,
        category: data.category,
        status: data.status || "published",
      };

    default:
      return data;
  }
};

// Normalize fields that may be stored as JSON-encoded strings in Neon Postgres
const JSON_LIST_FIELDS = [
  "images",
  "names",
  "links",
  "authors",
  "inventors",
  "founders",
  "keywords",
  "categories",
  "achievements",
  "appScreenshots",
];

const normalizeRecord = (record) => {
  if (!record || typeof record !== "object") return record;
  const out = { ...record };
  for (const field of JSON_LIST_FIELDS) {
    if (typeof out[field] === "string") {
      const trimmed = out[field].trim();
      if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
        try {
          out[field] = JSON.parse(trimmed);
        } catch (e) {}
      }
    }
  }
  return out;
};

// Helper to prevent database connection timeouts from stalling responses indefinitely
const withTimeout = (promise, ms = 18000) => {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("DB Timeout")), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
};

async function runWithNeonRetry(fn) {
  try {
    return await withTimeout(fn(), 18000);
  } catch (err) {
    return await withTimeout(fn(), 18000);
  }
}

export default async function handler(req, res) {
  const { params } = req.query;
  const [tableName, id] = params || [];

  if (!tableName) {
    return res.status(400).json({ error: "Table name is required" });
  }

  const tableKey = tableName.toLowerCase();
  const model = getPrismaModel(tableKey);

  switch (req.method) {
    case "GET": {
      if (!id) {
        const cached = SERVER_TABLE_CACHE.get(tableKey);
        if (cached && Date.now() - cached.ts < SERVER_CACHE_TTL_MS) {
          return res.status(200).json({ data: cached.data });
        }
      }

      // 1. Try Prisma if available (with cold-start-safe timeout + retry for Neon Postgres)
      if (model) {
        try {
          if (id) {
            const item = await runWithNeonRetry(() => model.findUnique({ where: { id } }));
            if (item) return res.status(200).json({ data: normalizeRecord(item) });
          } else {
            const items = await runWithNeonRetry(() =>
              model.findMany({ orderBy: { createdAt: "desc" } })
            );
            if (items && items.length > 0) {
              const normalized = items.map(normalizeRecord);
              SERVER_TABLE_CACHE.set(tableKey, { ts: Date.now(), data: normalized });
              return res.status(200).json({ data: normalized });
            }
          }
        } catch (dbErr) {
          // Fall through to local JSON store if DB is genuinely unreachable
        }
      }

      // 2. Reliable File-backed JSON store
      const localItems = readCollection(tableKey);
      if (id) {
        const found = localItems.find((i) => i.id === id || i._id === id);
        if (!found) return res.status(404).json({ error: "Item not found" });
        return res.status(200).json({ data: found });
      }
      return res.status(200).json({ data: localItems });
    }

    case "POST": {
      const body = req.body || {};
      let createdPrisma = null;

      // 1. Attempt Prisma if available
      if (model) {
        try {
          const transformed = transformDataForDB(tableKey, body);
          createdPrisma = await runWithNeonRetry(() => model.create({ data: transformed }));
        } catch (e) {
          // Continue to JSON store
        }
      }

      // 2. Always persist to JSON store and clear cached collection
      const savedItem = jsonAddItem(tableKey, body);
      invalidateTableCache(tableKey);
      return res.status(201).json({ data: createdPrisma || savedItem });
    }

    case "PUT": {
      if (!id) return res.status(400).json({ error: "ID is required for updates" });
      const body = req.body || {};
      let updatedPrisma = null;

      if (model) {
        try {
          const transformed = transformDataForDB(tableKey, body);
          updatedPrisma = await runWithNeonRetry(() =>
            model.update({
              where: { id },
              data: { ...transformed, updatedAt: new Date() },
            })
          );
        } catch (e) {
          // Continue to JSON store
        }
      }

      const updatedItem = jsonUpdateItem(tableKey, id, body);
      invalidateTableCache(tableKey);
      if (!updatedItem && !updatedPrisma) {
        return res.status(404).json({ error: "Item not found" });
      }
      return res.status(200).json({ data: updatedPrisma || updatedItem });
    }

    case "DELETE": {
      if (!id) return res.status(400).json({ error: "ID is required for deletion" });

      if (model) {
        try {
          await runWithNeonRetry(() => model.delete({ where: { id } }));
        } catch (e) {
          // Continue to JSON store
        }
      }

      jsonDeleteItem(tableKey, id);
      invalidateTableCache(tableKey);
      return res.status(200).json({ message: "Item deleted successfully" });
    }

    default:
      res.setHeader("Allow", ["GET", "POST", "PUT", "DELETE"]);
      return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }
}
