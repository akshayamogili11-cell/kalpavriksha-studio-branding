const DB_NAME = "kalpavriksha-studio";
const DB_VERSION = 4;
const DEFAULT_CATEGORIES = [
  "Home Décor", "Macramé Creations", "Wall Hangings", "Handmade Gifts",
  "Custom Creations", "Festive Collections"
];
const LEGACY_CATEGORY_COLLECTIONS = [
  "Kids' Hand Embroidered Frocks", "Girls' Hand Embroidered Clothing",
  "Embroidered Shirts", "Bleach Painting", "Custom T-Shirts", "Custom Shirts",
  "Artistic Pants", "Personalised Handmade Gifts", "Kids' Embroidered Frocks",
  "Girls' Embroidered Clothing", "Women's Fashion", "Bleach-Painted Clothing",
  "Customised Fashion"
];
const BRAND_COLLECTIONS = [
  { id: "kalpavriksha-home-decor", name: "Home Décor", description: "Thoughtful handmade details for a home with soul.", subcategories: ["Wall Accents", "Tabletop Details", "Plant Hangers"] },
  { id: "kalpavriksha-macrame", name: "Macramé Creations", description: "Quietly beautiful pieces shaped by patient hands.", subcategories: ["Wall Hangings", "Plant Hangers", "Keepsakes"] },
  { id: "kalpavriksha-wall-hangings", name: "Wall Hangings", description: "Handmade art to bring warmth and meaning to your walls.", subcategories: ["Macramé", "Textile Art", "Custom Designs"] },
  { id: "kalpavriksha-gifts", name: "Handmade Gifts", description: "Personal, considered gifts for the moments that matter.", subcategories: ["Celebrations", "Keepsakes", "Personalised Pieces"] },
  { id: "kalpavriksha-custom", name: "Custom Creations", description: "Made with you, for the story only you can tell.", subcategories: ["Custom Colours", "Personalised Details", "Made to Order"] },
  { id: "kalpavriksha-festive", name: "Festive Collections", description: "Handcrafted accents for gathering, giving and celebrating.", subcategories: ["Seasonal Décor", "Festive Gifts", "Celebration Details"] }
];
const NAV_ITEMS = [
  ["overview", "Dashboard Overview"], ["add", "Add New Product"], ["products", "All Products"],
  ["drafts", "Draft Products"], ["published", "Published Products"], ["categories", "Product Categories"],
  ["images", "Image Library"], ["collections", "Manage Collections"], ["sections", "Homepage Sections"],
  ["orders", "Orders"], ["enquiries", "Customer Enquiries"], ["downloads", "Digital Products"],
  ["website-preview", "Website Preview"], ["settings", "Store Settings"]
];
const SEED_SECTIONS = [
  { id: "hero", type: "hero", title: "Handcrafted with Love. Inspired by Tradition.", description: "Thoughtfully handmade creations inspired by Indian heritage, timeless craftsmanship and the beauty of making things with care.", tagline: "ROOTED IN TRADITION. WOVEN WITH LOVE.", buttonText: "Shop Collection", buttonHref: "#shop", secondaryButtonText: "Explore Our Story", secondaryButtonHref: "#about", visible: true, background: "#F7F3E9", color: "#304A38", layout: "split" },
  { id: "about", type: "about", title: "A little meaning in every handmade detail.", description: "Kalpavriksha, the wish-fulfilling tree, is a symbol of abundance, growth and possibility. At Kalpavriksha Studio, we bring that spirit to thoughtful handmade creations—rooted in Indian heritage, shaped by patient hands and made to be treasured.", visible: true, background: "#FFFFFF", color: "#304A38", layout: "split" },
  { id: "collections", type: "collections", title: "Made to be treasured", description: "Explore handmade pieces shaped by tradition, creativity and thoughtful craftsmanship.", visible: true, background: "#F7F3E9", color: "#304A38", layout: "cards" },
  { id: "featured", type: "products", title: "A few favourites", description: "Handmade pieces to love and keep.", visible: true, background: "#FFFFFF", color: "#304A38", layout: "grid", category: "", featuredOnly: true },
  { id: "bestsellers", type: "products", title: "Bestselling pieces", description: "Loved by our community.", visible: true, background: "#F7F3E9", color: "#304A38", layout: "grid", category: "", bestsellerOnly: true },
  { id: "arrivals", type: "products", title: "New arrivals", description: "Freshly made, ready to find a home.", visible: true, background: "#FFFFFF", color: "#304A38", layout: "grid", category: "", featuredOnly: false },
  { id: "custom-orders", type: "promo", title: "A creation, made just for you.", description: "Every custom creation begins with your imagination. Bring us your idea and tell us what you would love to create.", buttonText: "ENQUIRE ABOUT A CUSTOM ORDER", buttonHref: "#custom-orders", visible: true, background: "#304A38", color: "#F7F3E9", layout: "center" },
  { id: "testimonials", type: "testimonials", title: "Kind words", description: "", quote: "", attribution: "", visible: false, background: "#FFFFFF", color: "#304A38", layout: "center" },
  { id: "contact", type: "contact", title: "Let's make something special.", description: "Have a custom idea or a question? We'd love to hear from you.", email: "", phone: "", visible: true, background: "#304A38", color: "#F7F3E9", layout: "band" },
  { id: "faqs", type: "faq", title: "Frequently asked questions", description: "", visible: true, background: "#F7F3E9", color: "#304A38", layout: "standard" },
  { id: "policies", type: "policy", title: "Shipping & returns", description: "", visible: true, background: "#FFFFFF", color: "#304A38", layout: "standard" },
  { id: "digital-downloads", type: "downloads", title: "Digital creations", description: "Thoughtful downloads for your own creative moments.", visible: true, background: "#F7F3E9", color: "#304A38", layout: "grid" }
];
const DEFAULT_SITE_SETTINGS = {
  id: "site", name: "KALPAVRIKSHA STUDIO", tagline: "ROOTED IN TRADITION. WOVEN WITH LOVE.",
  email: "", phone: "", whatsapp: "", address: "", instagram: "", facebook: "", pinterest: "",
  footer: "Made with intention, just for you.", about: "", faqs: [], shippingPolicy: "", returnsPolicy: ""
};

let db;
let cloud = null;
let adminUnlocked = false;
let currentPage = "overview";
let toastTimer;
let draggedSection = null;
let catalogQuery = "";
const imageObjectUrls = new WeakMap();
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const requestPromise = request => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
const transactionDone = transaction => new Promise((resolve, reject) => {
  transaction.oncomplete = resolve;
  transaction.onerror = () => reject(transaction.error);
  transaction.onabort = () => reject(transaction.error || new Error("Database transaction aborted"));
});

function localAll(storeName) {
  return requestPromise(db.transaction(storeName, "readonly").objectStore(storeName).getAll());
}

function localGet(storeName, key) {
  return requestPromise(db.transaction(storeName, "readonly").objectStore(storeName).get(key));
}

async function localSave(storeName, value) {
  const tx = db.transaction(storeName, "readwrite");
  tx.objectStore(storeName).put(value);
  await transactionDone(tx);
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Unable to load Firebase SDK: ${src}`));
    document.head.append(script);
  });
}

async function setupFirebase() {
  const config = window.KALPAVRIKSHA_FIREBASE_CONFIG;
  if (!config || !config.apiKey || !config.projectId || !config.appId || !config.storageBucket) return;
  const version = "13.5.1";
  await loadScript(`https://www.gstatic.com/firebasejs/${version}/firebase-app-compat.js`);
  await loadScript(`https://www.gstatic.com/firebasejs/${version}/firebase-auth-compat.js`);
  await loadScript(`https://www.gstatic.com/firebasejs/${version}/firebase-firestore-compat.js`);
  await loadScript(`https://www.gstatic.com/firebasejs/${version}/firebase-storage-compat.js`);
  if (!window.firebase) throw new Error("Firebase SDK loaded without its app namespace.");
  if (!firebase.apps.length) firebase.initializeApp(config);
  cloud = {
    auth: firebase.auth(),
    firestore: firebase.firestore(),
    storage: firebase.storage()
  };
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("products")) database.createObjectStore("products", { keyPath: "id" });
      if (!database.objectStoreNames.contains("sections")) database.createObjectStore("sections", { keyPath: "id" });
      if (!database.objectStoreNames.contains("categories")) database.createObjectStore("categories", { keyPath: "id" });
      if (!database.objectStoreNames.contains("collections")) database.createObjectStore("collections", { keyPath: "id" });
      if (!database.objectStoreNames.contains("downloads")) database.createObjectStore("downloads", { keyPath: "id" });
      if (!database.objectStoreNames.contains("shopping")) database.createObjectStore("shopping", { keyPath: "id" });
      if (!database.objectStoreNames.contains("privateProducts")) database.createObjectStore("privateProducts", { keyPath: "id" });
      if (!database.objectStoreNames.contains("settings")) database.createObjectStore("settings", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function all(storeName, publishedProductsOnly = false) {
  if (cloud) {
    let query = cloud.firestore.collection(storeName);
    if (storeName === "products" && publishedProductsOnly) query = query.where("status", "==", "published");
    const snapshot = await query.get();
    return snapshot.docs.map(document => document.data());
  }
  return localAll(storeName);
}

async function get(storeName, id) {
  if (cloud) {
    const snapshot = await cloud.firestore.collection(storeName).doc(id).get();
    return snapshot.exists ? snapshot.data() : undefined;
  }
  return localGet(storeName, id);
}

function assetPaths(value = {}) {
  return [
    ...(value.images || []).map(image => image.storagePath).filter(Boolean),
    value.banner?.storagePath,
    value.cover?.storagePath,
    value.filePath
  ].filter(Boolean);
}

async function uploadCloudAsset(path, blob, contentType, exposeDownloadUrl = true) {
  const reference = cloud.storage.ref().child(path);
  await reference.put(blob, { contentType: contentType || blob.type });
  return exposeDownloadUrl ? reference.getDownloadURL() : "";
}

async function prepareCloudDocument(storeName, value) {
  const saved = { ...value };
  if (storeName === "products") {
    saved.images = await Promise.all((value.images || []).map(async image => {
      if (!image.blob) return image;
      const storagePath = `site-media/products/${value.id}/${image.id}-${image.name}`;
      const url = await uploadCloudAsset(storagePath, image.blob, image.type);
      const { blob, ...metadata } = image;
      return { ...metadata, storagePath, url };
    }));
  }
  if (storeName === "sections" && value.banner?.blob) {
    const banner = value.banner;
    const storagePath = `site-media/banners/${value.id}/${banner.id}-${banner.name}`;
    const url = await uploadCloudAsset(storagePath, banner.blob, banner.type);
    const { blob, ...metadata } = banner;
    saved.banner = { ...metadata, storagePath, url };
  }
  if (storeName === "downloads" && value.cover?.blob) {
    const cover = value.cover;
    const storagePath = `site-media/download-covers/${value.id}/${cover.id}-${cover.name}`;
    const url = await uploadCloudAsset(storagePath, cover.blob, cover.type);
    const { blob, ...metadata } = cover;
    saved.cover = { ...metadata, storagePath, url };
  }
  if (storeName === "downloads" && value.fileBlob) {
    const storagePath = `private-downloads/${value.id}/${value.fileName}`;
    await uploadCloudAsset(storagePath, value.fileBlob, value.fileType, false);
    delete saved.fileBlob;
    saved.filePath = storagePath;
  }
  return saved;
}

async function save(storeName, value) {
  try {
    if (cloud) {
      const previous = await get(storeName, value.id);
      const prepared = await prepareCloudDocument(storeName, value);
      await cloud.firestore.collection(storeName).doc(value.id).set(prepared);
      const kept = new Set(assetPaths(prepared));
      const shared = new Set((await all(storeName)).filter(item => item.id !== value.id).flatMap(assetPaths));
      for (const path of assetPaths(previous)) {
        if (!kept.has(path) && !shared.has(path)) await cloud.storage.ref().child(path).delete();
      }
      return prepared;
    }
    await localSave(storeName, value);
    return value;
  } catch (error) {
    showToast(`Save failed: ${error.message}`);
    throw error;
  }
}

async function remove(storeName, id) {
  try {
    if (cloud) {
      const previous = await get(storeName, id);
      await cloud.firestore.collection(storeName).doc(id).delete();
      const shared = new Set((await all(storeName)).flatMap(assetPaths));
      for (const path of assetPaths(previous)) if (!shared.has(path)) await cloud.storage.ref().child(path).delete();
      return;
    }
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).delete(id);
    await transactionDone(tx);
  } catch (error) {
    showToast(`Delete failed: ${error.message}`);
    throw error;
  }
}

async function initialize() {
  if (cloud && !cloud.auth.currentUser) return;
  let categories = await all("categories");
  if (!categories.length) {
    if (cloud) {
      for (const name of DEFAULT_CATEGORIES) await save("categories", { id: name, name });
    } else {
      const tx = db.transaction("categories", "readwrite");
      DEFAULT_CATEGORIES.forEach(name => tx.objectStore("categories").put({ id: name, name }));
      await transactionDone(tx);
    }
  }
  categories = await all("categories");
  for (const name of DEFAULT_CATEGORIES.filter(item => !categories.some(category => category.id === item || category.name === item))) {
    await save("categories", { id: name, name });
  }
  if (!await get("settings", "product-category-list-v2")) {
    const products = await all("products");
    for (const category of categories.filter(item => !DEFAULT_CATEGORIES.includes(item.name))) {
      if (!products.some(product => product.category === category.name)) await remove("categories", category.id);
    }
    await save("settings", { id: "product-category-list-v2", complete: true });
  }
  if (!await get("settings", "product-publishing-status-v1")) {
    for (const product of await all("products")) {
      if (!product.status) await save("products", {
        ...product,
        status: product.visible === false ? "draft" : "published",
        createdAt: product.createdAt || product.updatedAt || Date.now()
      });
    }
    await save("settings", { id: "product-publishing-status-v1", complete: true });
  }
  if (!await get("settings", "private-product-cost-v1")) {
    for (const product of await all("products")) {
      if (Object.prototype.hasOwnProperty.call(product, "costPrice")) {
        await save("privateProducts", { id: product.id, costPrice: product.costPrice, updatedAt: Date.now() });
        const { costPrice, ...publicProduct } = product;
        await save("products", publicProduct);
      }
    }
    await save("settings", { id: "private-product-cost-v1", complete: true });
  }
  const collections = await all("collections");
  if (!collections.length) {
    const tx = db && !cloud ? db.transaction("collections", "readwrite") : null;
    for (const [order, collectionSeed] of BRAND_COLLECTIONS.entries()) {
      const collection = { ...collectionSeed, visible: true, order };
      if (cloud) await save("collections", collection);
      else tx.objectStore("collections").put(collection);
    }
    if (tx) await transactionDone(tx);
  }
  const sections = await all("sections");
  if (!sections.length) {
    if (cloud) {
      for (const [order, section] of SEED_SECTIONS.entries()) await save("sections", { ...section, order });
    } else {
      const tx = db.transaction("sections", "readwrite");
      SEED_SECTIONS.forEach((section, order) => tx.objectStore("sections").put({ ...section, order }));
      await transactionDone(tx);
    }
  } else {
    const palette = {
      "#f6f1e9": "#FAF8F0",
      "#fffdf9": "#FAF8F0",
      "#302931": "#244B38",
      "#f1e9ee": "#A9B8A0",
      "#43253d": "#244B38"
    };
    const defaultSectionIds = new Set(["hero", "about", "collections", "featured", "bestsellers", "arrivals"]);
    const changed = sections.map(section => {
      const background = palette[section.background?.toLowerCase()];
      const currentColor = section.color?.toLowerCase();
      const color = palette[currentColor] || (defaultSectionIds.has(section.id) && currentColor === "#171a17" ? "#244B38" : undefined);
      const addSecondaryButton = section.id === "hero" && section.secondaryButtonText === undefined;
      return background || color || addSecondaryButton ? {
        ...section,
        ...(background ? { background } : {}),
        ...(color ? { color } : {}),
        ...(addSecondaryButton ? { buttonText: "Explore collections", buttonHref: "#collections", secondaryButtonText: "Our story", secondaryButtonHref: "#about" } : {})
      } : null;
    }).filter(Boolean);
    if (cloud) {
      for (const section of changed) await save("sections", section);
    } else {
      const tx = db.transaction("sections", "readwrite");
      changed.forEach(section => tx.objectStore("sections").put(section));
      await transactionDone(tx);
    }
  }
  if (!await get("settings", "site")) {
    await save("settings", DEFAULT_SITE_SETTINGS);
  }
  if (!await get("settings", "forest-green-palette-v1")) {
    const existing = await all("sections");
    if (!existing.some(section => section.id === "bestsellers")) {
      await save("sections", { ...SEED_SECTIONS.find(section => section.id === "bestsellers"), order: existing.length });
    }
    await save("settings", { id: "forest-green-palette-v1", complete: true });
  }
  if (!await get("settings", "editable-content-v1")) {
    const existing = await all("sections");
    for (const [index, section] of SEED_SECTIONS.filter(item => ["faqs", "policies", "digital-downloads"].includes(item.id)).entries()) {
      if (!existing.some(item => item.id === section.id)) {
        await save("sections", { ...section, order: existing.length + index });
      }
    }
    await save("settings", { id: "editable-content-v1", complete: true });
  }
  if (!await get("settings", "digital-downloads-section-v1")) {
    const existing = await all("sections");
    const digitalSection = SEED_SECTIONS.find(section => section.id === "digital-downloads");
    if (!existing.some(section => section.id === digitalSection.id)) {
      await save("sections", { ...digitalSection, order: existing.length });
    }
    await save("settings", { id: "digital-downloads-section-v1", complete: true });
  }
  if (!await get("settings", "luxury-studio-redesign-v1")) {
    let updatedSettings = { ...(await get("settings", "site") || DEFAULT_SITE_SETTINGS) };
    if (updatedSettings.tagline === "Made with intention, just for you.") {
      updatedSettings.tagline = "Where Imagination Becomes Art.";
    }
    await save("settings", updatedSettings);

    let existingSections = await all("sections");
    const hero = existingSections.find(section => section.id === "hero");
    if (hero && ["Art made personal.", "ART THAT TELLS A STORY."].includes(hero.title)) {
      const newHero = {
        ...hero,
        ...SEED_SECTIONS.find(section => section.id === "hero"),
        order: 0
      };
      await save("sections", newHero);
    }
    const collectionBlock = existingSections.find(section => section.id === "collections");
    if (collectionBlock && collectionBlock.title === "Explore our collections") {
      await save("sections", {
        ...collectionBlock,
        title: "A world of imagination",
        description: "Explore handmade art, embroidery, creative fashion and digital pieces from Kalpavriksha Studio.",
        background: "#F8F5EA",
        color: "#183D2B"
      });
    }
    const testimonial = existingSections.find(section => section.id === "testimonials");
    if (testimonial && testimonial.quote === "Every detail felt so personal. You can feel the care that went into making it.") {
      await save("sections", { ...testimonial, visible: false, quote: "", attribution: "" });
    }
    if (!await get("sections", "custom-orders")) {
      await save("sections", { ...SEED_SECTIONS.find(section => section.id === "custom-orders"), order: 60 });
    }

    const products = await all("products");
    const collections = await all("collections");
    const seededBrandIds = new Set(BRAND_COLLECTIONS.map(collection => collection.id));
    for (const legacy of collections.filter(collection => DEFAULT_CATEGORIES.includes(collection.id) && !seededBrandIds.has(collection.id))) {
      const attached = products.some(product => (product.collectionIds || []).includes(legacy.id));
      if (!attached) await save("collections", { ...legacy, visible: false });
    }
    for (const [index, collectionSeed] of BRAND_COLLECTIONS.entries()) {
      let collection = await get("collections", collectionSeed.id);
      if (!collection) {
        collection = { ...collectionSeed, visible: true, order: index };
        await save("collections", collection);
      }
      const sectionId = `brand-collection-${collection.id}`;
      if (!await get("sections", sectionId)) {
        const tones = [
          { background: "#183D2B", color: "#F8F5EA" },
          { background: "#EEE9DB", color: "#183D2B" },
          { background: "#A5B39A", color: "#101310" },
          { background: "#191E19", color: "#F8F5EA" },
          { background: "#A5B39A", color: "#101310" },
          { background: "#526747", color: "#F8F5EA" },
          { background: "#24563C", color: "#F8F5EA" }
        ];
        await save("sections", {
          id: sectionId, type: "products", title: collection.name,
          description: collection.description, collectionId: collection.id,
          visible: true, layout: "grid", order: 2.1 + index / 10, ...tones[index]
        });
      }
    }
    const finalSections = await all("sections");
    const desiredOrder = ["hero", "collections", "featured", "arrivals", "bestsellers", "about", "custom-orders", "testimonials", "contact", "faqs", "policies", "digital-downloads"];
    const priority = new Map(desiredOrder.map((sectionId, index) => [sectionId, index * 10]));
    const palette = {
      "#faf8f0": "#F8F5EA", "#fffdf9": "#F8F5EA", "#f6f1e9": "#F8F5EA",
      "#f0ebdd": "#EEE9DB", "#f1e9ee": "#A5B39A", "#a9b8a0": "#A5B39A",
      "#244b38": "#183D2B", "#43253d": "#183D2B", "#596b46": "#526747",
      "#171a17": "#101310", "#303530": "#191E19"
    };
    for (const section of finalSections) {
      if (section.id.startsWith("brand-collection-")) continue;
      const toneBackground = palette[section.background?.toLowerCase()];
      const toneColor = palette[section.color?.toLowerCase()];
      const changes = {
        ...(priority.has(section.id) ? { order: priority.get(section.id) } : {}),
        ...(toneBackground ? { background: toneBackground } : {}),
        ...(toneColor ? { color: toneColor } : {})
      };
      if (Object.keys(changes).length) await save("sections", { ...section, ...changes });
    }
    await save("settings", { id: "luxury-studio-redesign-v1", complete: true });
  }
  if (!await get("settings", "editorial-homepage-v3")) {
    const previousNames = {
      "kalpavriksha-embroidery": "KALPAVRIKSHA EMBROIDERY",
      "kalpavriksha-wear": "KALPAVRIKSHA WEAR",
      "kalpavriksha-digital": "KALPAVRIKSHA DIGITAL"
    };
    const previousDescriptions = {
      "kalpavriksha-macrame": "Sculptural knots and mindful, handmade art.",
      "kalpavriksha-embroidery": "Hand-embroidered keepsakes and heirloom details.",
      "kalpavriksha-wear": "Artful clothing, made thoughtfully for everyday.",
      "kalpavriksha-bleach-art": "Individual wearable art with an artistic edge.",
      "kalpavriksha-digital": "Journals, ebooks and inspiration for your next idea."
    };
    const oldOrders = {
      "kalpavriksha-macrame": 0, "kalpavriksha-embroidery": 1, "kalpavriksha-wear": 2,
      "kalpavriksha-bleach-art": 3, "kalpavriksha-digital": 4
    };
    for (const [order, seed] of BRAND_COLLECTIONS.entries()) {
      const current = await get("collections", seed.id);
      if (!current) {
        await save("collections", { ...seed, visible: true, order });
      } else {
        const shouldRename = current.name === previousNames[seed.id];
        const shouldUpdateDescription = current.description === previousDescriptions[seed.id];
        await save("collections", {
          ...current,
          ...(shouldRename ? { name: seed.name } : {}),
          ...(shouldUpdateDescription ? { description: seed.description } : {}),
          ...(!Array.isArray(current.subcategories) ? { subcategories: seed.subcategories } : {}),
          ...(oldOrders[seed.id] === current.order ? { order } : {})
        });
      }
      const sectionId = `brand-collection-${seed.id}`;
      const section = await get("sections", sectionId);
      if (!section) {
        const tones = [
          { background: "#183D2B", color: "#F8F5EA" },
          { background: "#EEE9DB", color: "#183D2B" },
          { background: "#A5B39A", color: "#101310" },
          { background: "#191E19", color: "#F8F5EA" },
          { background: "#A5B39A", color: "#101310" },
          { background: "#526747", color: "#F8F5EA" },
          { background: "#24563C", color: "#F8F5EA" }
        ];
        await save("sections", {
          id: sectionId, type: "products", title: seed.name, description: seed.description,
          collectionId: seed.id, visible: true, layout: "grid", order: 2.1 + order / 10, ...tones[order]
        });
      } else {
        const oldTitle = previousNames[seed.id] || seed.name;
        const oldDescription = previousDescriptions[seed.id] || seed.description;
        if (section.title === oldTitle || section.description === oldDescription) {
          await save("sections", {
            ...section,
            ...(section.title === oldTitle ? { title: seed.name } : {}),
            ...(section.description === oldDescription ? { description: seed.description } : {})
          });
        }
      }
    }
    const site = await get("settings", "site") || DEFAULT_SITE_SETTINGS;
    await save("settings", { ...site, footer: site.footer === "Made with intention, just for you." ? site.tagline : site.footer });
    const existingSections = await all("sections");
    const about = existingSections.find(section => section.id === "about");
    const oldAboutText = "Kalpavriksha Studio celebrates the beauty of thoughtful, handmade design. Each piece is created with care, inspired by the people who make it their own.";
    if (about && (about.title === "Made by hand, made with heart." || about.description === oldAboutText)) {
      await save("sections", {
        ...about,
        ...(about.title === "Made by hand, made with heart." ? { title: "THE ART OF CREATING SOMETHING MEANINGFUL." } : {}),
        ...(about.description === oldAboutText ? { description: "Kalpavriksha Studio is a creative space celebrating handmade artistry, thoughtful details, personalised fashion and timeless inspiration. Every creation brings imagination, craftsmanship and individuality together." } : {})
      });
    }
    const collectionBlock = existingSections.find(section => section.id === "collections");
    if (collectionBlock && collectionBlock.description === "Discover five expressions of the Kalpavriksha Studio creative spirit.") {
      await save("sections", { ...collectionBlock, description: SEED_SECTIONS.find(section => section.id === "collections").description });
    }
    const hero = existingSections.find(section => section.id === "hero");
    if (hero && hero.title === "ART THAT TELLS A STORY." && hero.layout === "standard") {
      await save("sections", { ...hero, layout: "split" });
    }
    await save("settings", { id: "editorial-homepage-v3", complete: true });
  }
  if (!await get("settings", "legacy-category-collections-v4")) {
    const [existingCollections, existingProducts] = await Promise.all([all("collections"), all("products")]);
    for (const collection of existingCollections.filter(item => DEFAULT_CATEGORIES.includes(item.id) || LEGACY_CATEGORY_COLLECTIONS.includes(item.id))) {
      const inUse = existingProducts.some(product => (product.collectionIds || []).includes(collection.id));
      if (!inUse) await save("collections", { ...collection, visible: false });
    }
    await save("settings", { id: "legacy-category-collections-v4", complete: true });
  }
  if (!await get("settings", "heritage-brand-refresh-v2")) {
    const site = await get("settings", "site") || DEFAULT_SITE_SETTINGS;
    if (site.tagline === "Where Imagination Becomes Art.") {
      await save("settings", { ...site, tagline: DEFAULT_SITE_SETTINGS.tagline });
    }
    const priorContent = {
      hero: {
        "ART THAT TELLS A STORY.": SEED_SECTIONS.find(section => section.id === "hero"),
        "Art made personal.": SEED_SECTIONS.find(section => section.id === "hero")
      },
      about: {
        "THE ART OF CREATING SOMETHING MEANINGFUL.": SEED_SECTIONS.find(section => section.id === "about")
      },
      collections: {
        "A world of imagination": SEED_SECTIONS.find(section => section.id === "collections")
      }
    };
    for (const section of await all("sections")) {
      const replacement = priorContent[section.id]?.[section.title];
      const changes = { ...section };
      let changed = false;
      if (replacement) {
        if (section.title !== replacement.title || section.description !== replacement.description) {
          changes.title = replacement.title;
          changes.description = replacement.description;
          changed = true;
        }
        if (section.id === "hero") {
          for (const key of ["tagline", "buttonText", "buttonHref", "secondaryButtonText", "secondaryButtonHref"]) {
            if (section[key] !== replacement[key]) {
              changes[key] = replacement[key];
              changed = true;
            }
          }
        }
      }
      const background = storefrontColor(section.background, "background", "");
      const color = storefrontColor(section.color, "foreground", "");
      if (background && background !== section.background) {
        changes.background = background;
        changed = true;
      }
      if (color && color !== section.color) {
        changes.color = color;
        changed = true;
      }
      if (changed) await save("sections", changes);
    }
    const existingCollections = await all("collections");
    const existingProducts = await all("products");
    const retiredCollectionIds = new Set([
      "kalpavriksha-embroidery", "kalpavriksha-kids", "kalpavriksha-wear",
      "kalpavriksha-bleach-art", "kalpavriksha-digital"
    ]);
    for (const collection of existingCollections.filter(item => retiredCollectionIds.has(item.id))) {
      const stillUsed = existingProducts.some(product => (product.collectionIds || []).includes(collection.id));
      if (!stillUsed && collection.visible !== false) await save("collections", { ...collection, visible: false });
    }
    const existingSections = await all("sections");
    for (const [order, collection] of BRAND_COLLECTIONS.entries()) {
      if (!existingCollections.some(item => item.id === collection.id)) {
        await save("collections", { ...collection, visible: true, order });
      }
      const sectionId = `brand-collection-${collection.id}`;
      if (!existingSections.some(item => item.id === sectionId)) {
        await save("sections", {
          id: sectionId, type: "products", title: collection.name,
          description: collection.description, collectionId: collection.id,
          visible: true, layout: "grid", order: 2.1 + order / 10,
          background: order % 2 ? "#FFFFFF" : "#F7F3E9", color: "#304A38"
        });
      }
    }
    await save("settings", { id: "heritage-brand-refresh-v2", complete: true });
  }
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function escapeAttr(value = "") {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

function safeHref(value, fallback = "#") {
  const href = String(value || "").trim();
  return /^(https?:\/\/|mailto:|tel:|#|\/)/i.test(href) ? href : fallback;
}

function id() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function money(value) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

function storefrontColor(value, role, fallback) {
  const legacyColors = {
    background: {
      "#f8f5ea": "#F7F3E9", "#faf8f0": "#F7F3E9", "#fffdf9": "#F7F3E9",
      "#f6f1e9": "#F7F3E9", "#eee9db": "#F7F3E9", "#f0ebdd": "#F7F3E9",
      "#a5b39a": "#A6AE98", "#183d2b": "#304A38", "#244b38": "#304A38",
      "#24563c": "#304A38", "#344936": "#304A38", "#191e19": "#171A17",
      "#101310": "#171A17", "#171a17": "#171A17", "#303530": "#171A17",
      "#302931": "#171A17", "#43253d": "#304A38", "#526747": "#A6AE98",
      "#596b46": "#A6AE98", "#8a765f": "#A6AE98", "#a9b8a0": "#A6AE98",
      "#f1e9ee": "#F7F3E9", "#b69a68": "#C5AD7C", "#c5a46d": "#C5AD7C"
    },
    foreground: {
      "#f8f5ea": "#F7F3E9", "#faf8f0": "#F7F3E9", "#fffdf9": "#F7F3E9",
      "#a5b39a": "#F7F3E9", "#eee9db": "#171A17", "#f0ebdd": "#171A17",
      "#183d2b": "#304A38", "#244b38": "#304A38", "#24563c": "#304A38",
      "#344936": "#304A38", "#191e19": "#171A17", "#101310": "#171A17",
      "#171a17": "#171A17", "#303530": "#171A17", "#302931": "#171A17",
      "#43253d": "#304A38", "#526747": "#A6AE98", "#596b46": "#A6AE98",
      "#8a765f": "#A6AE98", "#a9b8a0": "#A6AE98", "#f1e9ee": "#F7F3E9",
      "#b69a68": "#C5AD7C", "#c5a46d": "#C5AD7C"
    }
  };
  const original = String(value || "");
  return legacyColors[role][original.toLowerCase()] || original || fallback;
}

function productStatus(product) {
  return product.status || (product.visible === false ? "draft" : "published");
}

function isPublished(product) {
  return productStatus(product) === "published" && product.visible !== false;
}

function imageUrl(image) {
  if (image?.url) return image.url;
  if (!image?.blob) return "";
  if (!imageObjectUrls.has(image)) imageObjectUrls.set(image, URL.createObjectURL(image.blob));
  return imageObjectUrls.get(image);
}

function productPhoto(product, className = "") {
  const main = (product.images || []).find(image => image.id === product.mainImage) || (product.images || [])[0];
  const photoClass = `${className}${main ? " has-image" : " image-empty"}`;
  if (!main) return `<div class="${photoClass}" role="img" aria-label="${escapeAttr(`${product.name} — YOUR PRODUCT IMAGE HERE`)}"><span>YOUR PRODUCT IMAGE HERE</span></div>`;
  return `<div class="${photoClass}"><img src="${escapeAttr(imageUrl(main))}" alt="${escapeAttr(main.alt || product.name)}"></div>`;
}

function productCard(product) {
  const sale = Number(product.salePrice) > 0 && Number(product.salePrice) < Number(product.price);
  const discount = sale ? Math.round((1 - Number(product.salePrice) / Number(product.price)) * 100) : 0;
  return `<article class="product-card">
    <button class="product-photo-button" type="button" data-product-details="${escapeAttr(product.id)}" aria-label="View ${escapeAttr(product.name)}">${productPhoto(product, "product-image")}</button>
    <div class="product-info"><span class="product-category">${escapeHtml(product.category || "Uncategorized")}</span>
      <h3><button class="product-title" type="button" data-product-details="${escapeAttr(product.id)}">${escapeHtml(product.name)}</button></h3><p>${escapeHtml(product.shortDescription || product.description || "")}</p>
      <span class="product-price">${money(sale ? product.salePrice : product.price)}</span>
      ${sale ? `<span class="price-old">${money(product.price)}</span>` : ""}
      ${sale ? `<span class="discount-badge">${discount}% off</span>` : ""}
      ${product.soldOut || (!product.madeToOrder && Number(product.stock) < 1) ? `<span class="tag sold-out">Sold out</span>` : ""}
      <div class="product-card-actions product-card-links"><button class="text-action" type="button" data-product-details="${escapeAttr(product.id)}">View details</button><button class="text-action" type="button" data-product-enquiry="${escapeAttr(product.id)}">Enquire</button></div>
      <div class="product-card-actions"><button class="text-action" type="button" data-cart-add="${escapeAttr(product.id)}" ${product.soldOut || (!product.madeToOrder && Number(product.stock) < 1) ? "disabled" : ""}>${product.soldOut || (!product.madeToOrder && Number(product.stock) < 1) ? "Unavailable" : "Add to bag"} <span aria-hidden="true">↗</span></button><button class="wishlist-action" type="button" data-wishlist-add="${escapeAttr(product.id)}" aria-label="Save ${escapeAttr(product.name)} to wishlist">♡</button></div>
    </div></article>`;
}

async function sendProductEnquiry(productId) {
  const [product, loadedSettings] = await Promise.all([get("products", productId), get("settings", "site")]);
  if (!product || !isPublished(product)) return showToast("This product is not available for enquiries.");
  const settings = { ...DEFAULT_SITE_SETTINGS, ...loadedSettings };
  const number = String(settings.whatsapp || "").replace(/\D/g, "");
  const message = `Hello KALPAVRIKSHA STUDIO, I would like to enquire about "${product.name}" (${money(Number(product.salePrice) > 0 && Number(product.salePrice) < Number(product.price) ? product.salePrice : product.price)}).`;
  if (number) {
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  } else if (settings.email) {
    window.location.href = `mailto:${encodeURIComponent(settings.email)}?subject=${encodeURIComponent(`Product enquiry — ${product.name}`)}&body=${encodeURIComponent(message)}`;
  } else {
    showToast("Add a studio WhatsApp number or email in Store Settings to enable product enquiries.");
  }
}

async function getBag() {
  return await localGet("shopping", "bag") || { id: "bag", items: [] };
}

async function getWishlist() {
  return await localGet("shopping", "wishlist") || { id: "wishlist", productIds: [] };
}

async function updateShopCounts() {
  if (!db) return;
  const [bag, wishlist] = await Promise.all([getBag(), getWishlist()]);
  $("#cart-count").textContent = bag.items.reduce((sum, item) => sum + item.quantity, 0);
  $("#wishlist-count").textContent = wishlist.productIds.length;
}

async function addToBag(productId, quantity = 1) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    showToast("Choose a quantity of at least one.");
    return;
  }
  const product = await get("products", productId);
  if (!product || !isPublished(product) || product.soldOut || (!product.madeToOrder && Number(product.stock) < 1)) {
    showToast("This piece is not currently available.");
    return;
  }
  const bag = await getBag();
  const entry = bag.items.find(item => item.productId === productId);
  if (entry) entry.quantity = product.madeToOrder ? entry.quantity + quantity : Math.min(Number(product.stock), entry.quantity + quantity);
  else bag.items.push({ productId, quantity: product.madeToOrder ? quantity : Math.min(Number(product.stock), quantity) });
  await localSave("shopping", bag);
  await updateShopCounts();
  showToast(`${product.name} added to your bag.`);
}

async function toggleWishlist(productId) {
  const wishlist = await getWishlist();
  const exists = wishlist.productIds.includes(productId);
  wishlist.productIds = exists
    ? wishlist.productIds.filter(item => item !== productId)
    : [...wishlist.productIds, productId];
  await localSave("shopping", wishlist);
  await updateShopCounts();
  showToast(exists ? "Removed from your wishlist." : "Saved to your wishlist.");
}

function renderProductDetails(product, previewOnly = false) {
  const dialog = $("#product-detail-dialog");
  const images = product.images || [];
  const main = images.find(image => image.id === product.mainImage) || images[0];
  const sale = Number(product.salePrice) > 0 && Number(product.salePrice) < Number(product.price);
  const discount = sale ? Math.round((1 - Number(product.salePrice) / Number(product.price)) * 100) : 0;
  const canPurchase = isPublished(product) && !product.soldOut && (product.madeToOrder || Number(product.stock) > 0);
  dialog.innerHTML = `<div class="modal-inner product-detail-layout"><button class="icon-button product-detail-close" type="button" data-close aria-label="Close product details">×</button><div><div class="product-detail-visual" id="detail-main-image">${main ? `<img src="${escapeAttr(imageUrl(main))}" alt="${escapeAttr(main.alt || product.name)}">` : `<span>YOUR PRODUCT IMAGE HERE</span>`}</div>${images.length > 1 ? `<div class="product-gallery">${images.map((image, index) => `<button type="button" data-gallery-photo="${index}" aria-label="View product image ${index + 1}"><img src="${escapeAttr(imageUrl(image))}" alt="${escapeAttr(image.alt || `${product.name}, image ${index + 1}`)}"></button>`).join("")}</div>` : ""}</div><div class="product-detail-copy"><span class="eyebrow">${escapeHtml(product.category || "Handcrafted piece")}</span><h2>${escapeHtml(product.name || "Untitled product")}</h2><p class="muted">${escapeHtml(product.shortDescription || product.description || "")}</p>${product.description && product.shortDescription ? `<p>${escapeHtml(product.description)}</p>` : ""}<div class="product-detail-price">${money(sale ? product.salePrice : product.price)}${sale ? `<span class="price-old">${money(product.price)}</span><span class="discount-badge">${discount}% off</span>` : ""}</div><dl class="product-specs">${product.sizes ? `<div><dt>Sizes</dt><dd>${escapeHtml(product.sizes)}</dd></div>` : ""}${product.colors ? `<div><dt>Colours</dt><dd>${escapeHtml(product.colors)}</dd></div>` : ""}${product.materials ? `<div><dt>Materials</dt><dd>${escapeHtml(product.materials)}</dd></div>` : ""}${product.dimensions ? `<div><dt>Dimensions</dt><dd>${escapeHtml(product.dimensions)}</dd></div>` : ""}${product.customization ? `<div><dt>Customisation</dt><dd>${escapeHtml(product.customization)}</dd></div>` : ""}${product.careInstructions ? `<div><dt>Care</dt><dd>${escapeHtml(product.careInstructions)}</dd></div>` : ""}${product.shipping ? `<div><dt>Shipping</dt><dd>${escapeHtml(product.shipping)}</dd></div>` : ""}</dl>${canPurchase && !previewOnly ? `<div class="detail-quantity"><label for="detail-quantity">Quantity</label><input id="detail-quantity" type="number" min="1" ${product.madeToOrder ? "" : `max="${Number(product.stock)}"`} value="1"></div>` : ""}<div class="product-detail-actions"><button class="button button-primary" type="button" data-cart-add="${escapeAttr(product.id)}" ${canPurchase ? "" : "disabled"}>${previewOnly ? "PREVIEW ONLY" : canPurchase ? "ADD TO BAG" : productStatus(product) === "draft" ? "UNPUBLISHED" : "SOLD OUT"}</button><button class="button button-outline" type="button" data-wishlist-add="${escapeAttr(product.id)}" ${canPurchase ? "" : "disabled"}>SAVE TO WISHLIST</button>${previewOnly ? "" : `<button class="button button-outline" type="button" data-product-enquiry="${escapeAttr(product.id)}">ENQUIRE</button>`}</div><p class="payment-note">${previewOnly ? "This is a private preview. Publishing is required before customers can buy or save it." : "Online payment is not available yet. Enquiry opens a WhatsApp or email draft; no payment is taken here."}</p></div></div>`;
  $$("[data-close]", dialog).forEach(button => button.addEventListener("click", () => dialog.close()));
  $$("[data-gallery-photo]", dialog).forEach(button => button.addEventListener("click", () => {
    const image = images[Number(button.dataset.galleryPhoto)];
    if (image) $("#detail-main-image").innerHTML = `<img src="${escapeAttr(imageUrl(image))}" alt="${escapeAttr(image.alt || product.name)}">`;
  }));
  $$("[data-product-enquiry]", dialog).forEach(button => button.addEventListener("click", () => sendProductEnquiry(button.dataset.productEnquiry)));
  if (!dialog.open) dialog.showModal();
}

async function openProductDetails(productId) {
  const product = await get("products", productId);
  if (product) renderProductDetails(product);
}

async function openShoppingDialog(type) {
  const dialog = $("#shopping-dialog");
  const bag = await getBag();
  const wishlist = await getWishlist();
  const products = await all("products", Boolean(cloud));
  const settings = { ...DEFAULT_SITE_SETTINGS, ...(await get("settings", "site")) };
  const list = type === "bag" ? bag.items : wishlist.productIds.map(productId => ({ productId, quantity: 1 }));
  const lines = list.map(item => {
    const product = products.find(candidate => candidate.id === item.productId && isPublished(candidate));
    if (!product) return "";
    const sale = Number(product.salePrice) > 0 && Number(product.salePrice) < Number(product.price);
    const unitPrice = Number(sale ? product.salePrice : product.price);
    return `<article class="shopping-line">${productPhoto(product, "shopping-line-photo")}<div class="shopping-line-copy"><h3>${escapeHtml(product.name)}</h3><span>${money(unitPrice)}</span>${type === "bag" ? `<div class="quantity-control"><button type="button" data-quantity="${escapeAttr(product.id)}" data-step="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-quantity="${escapeAttr(product.id)}" data-step="1" aria-label="Increase quantity">+</button></div>` : ""}</div><button class="text-action shopping-remove" type="button" data-shopping-remove="${escapeAttr(product.id)}">${type === "bag" ? "Remove" : "Unsave"}</button></article>`;
  }).filter(Boolean);
  const total = bag.items.reduce((sum, item) => {
    const product = products.find(candidate => candidate.id === item.productId && isPublished(candidate));
    return product ? sum + Number(product.salePrice > 0 && product.salePrice < product.price ? product.salePrice : product.price) * item.quantity : sum;
  }, 0);
  const contactReady = Boolean(settings.whatsapp || settings.email);
  dialog.innerHTML = `<div class="modal-inner"><div class="modal-head"><div><span class="eyebrow">${type === "bag" ? "Your selection" : "Saved for later"}</span><h2>${type === "bag" ? "Shopping bag" : "Wishlist"}</h2></div><button class="icon-button" type="button" data-close aria-label="Close">×</button></div>${lines.length ? `<div class="shopping-lines">${lines.join("")}</div>${type === "bag" ? `<div class="shopping-summary"><div><span>Subtotal</span><strong>${money(total)}</strong></div><div class="shopping-total"><span>Estimated total</span><strong>${money(total)}</strong></div></div><p class="payment-note">No delivery or tax has been added. Payment is not configured; this action sends an enquiry only and never charges a customer.</p>${contactReady ? `<button class="button button-primary button-full" id="send-order-enquiry">SEND ORDER ENQUIRY</button>` : `<p class="payment-note">Add a WhatsApp number or email address in Website Settings to enable order enquiries.</p>`}` : ""}` : `<div class="empty-state">${type === "bag" ? "Your bag is waiting for something special." : "Save a piece here to find it again later."}</div>`}</div>`;
  $$("[data-close]", dialog).forEach(button => button.addEventListener("click", () => dialog.close()));
  $$("[data-shopping-remove]", dialog).forEach(button => button.addEventListener("click", async () => {
    if (type === "bag") {
      bag.items = bag.items.filter(item => item.productId !== button.dataset.shoppingRemove);
      await localSave("shopping", bag);
    } else {
      wishlist.productIds = wishlist.productIds.filter(item => item !== button.dataset.shoppingRemove);
      await localSave("shopping", wishlist);
    }
    await updateShopCounts();
    openShoppingDialog(type);
  }));
  $$("[data-quantity]", dialog).forEach(button => button.addEventListener("click", async () => {
    const item = bag.items.find(entry => entry.productId === button.dataset.quantity);
    const product = products.find(entry => entry.id === button.dataset.quantity);
    if (!item || !product) return;
    item.quantity = product.madeToOrder ? item.quantity + Number(button.dataset.step) : Math.min(Number(product.stock), item.quantity + Number(button.dataset.step));
    if (item.quantity <= 0) bag.items = bag.items.filter(entry => entry.productId !== item.productId);
    await localSave("shopping", bag);
    await updateShopCounts();
    openShoppingDialog(type);
  }));
  $("#send-order-enquiry")?.addEventListener("click", () => sendOrderEnquiry(bag, products, settings));
  if (!dialog.open) dialog.showModal();
}

function sendOrderEnquiry(bag, products, settings) {
  const lines = bag.items.map(item => {
    const product = products.find(candidate => candidate.id === item.productId && isPublished(candidate));
    return product ? `${product.name} x ${item.quantity}` : "";
  }).filter(Boolean);
  const message = `Hello Kalpavriksha Studio, I would like to enquire about:\n${lines.join("\n")}\nEstimated total: ${money(bag.items.reduce((sum, item) => {
    const product = products.find(candidate => candidate.id === item.productId && isPublished(candidate));
    if (!product) return sum;
    return sum + Number(product.salePrice > 0 && product.salePrice < product.price ? product.salePrice : product.price) * item.quantity;
  }, 0))}`;
  if (settings.whatsapp) {
    const number = settings.whatsapp.replace(/\D/g, "");
    if (number) window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    else showToast("Add a valid WhatsApp number or email in Website Settings.");
  } else if (settings.email) {
    window.location.href = `mailto:${encodeURIComponent(settings.email)}?subject=${encodeURIComponent("Order enquiry")}&body=${encodeURIComponent(message)}`;
  }
}

function bindShopControls() {
  $("#search-toggle").addEventListener("click", () => {
    const panel = $("#site-search");
    panel.hidden = !panel.hidden;
    if (!panel.hidden) $("#site-search-input").focus();
  });
  $("#mobile-nav-toggle").addEventListener("click", event => {
    const navigation = $("#site-navigation");
    const expanded = event.currentTarget.getAttribute("aria-expanded") === "true";
    event.currentTarget.setAttribute("aria-expanded", String(!expanded));
    event.currentTarget.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("open", !expanded);
  });
  $("#site-search").addEventListener("submit", event => {
    event.preventDefault();
    catalogQuery = $("#site-search-input").value.trim();
    renderStorefront();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("#wishlist-open").addEventListener("click", () => openShoppingDialog("wishlist"));
  $("#cart-open").addEventListener("click", () => openShoppingDialog("bag"));
  $("#storefront").addEventListener("click", event => {
    const details = event.target.closest("[data-product-details]");
    const addCart = event.target.closest("[data-cart-add]");
    const wishlist = event.target.closest("[data-wishlist-add]");
    const enquiry = event.target.closest("[data-product-enquiry]");
    if (details) openProductDetails(details.dataset.productDetails);
    else if (addCart) addToBag(addCart.dataset.cartAdd);
    else if (wishlist) toggleWishlist(wishlist.dataset.wishlistAdd);
    else if (enquiry) sendProductEnquiry(enquiry.dataset.productEnquiry);
  });
  $("#product-detail-dialog").addEventListener("click", event => {
    const addCart = event.target.closest("[data-cart-add]");
    const wishlist = event.target.closest("[data-wishlist-add]");
    if (addCart) addToBag(addCart.dataset.cartAdd, Number($("#detail-quantity")?.value || 1));
    if (wishlist) toggleWishlist(wishlist.dataset.wishlistAdd);
  });
}

function bindBrandLogos() {
  $$("[data-brand-logo]").forEach(image => {
    image.addEventListener("error", () => { image.hidden = true; });
    if (image.complete && !image.naturalWidth) image.hidden = true;
  });
}

function renderEnquiryForm(type, categories) {
  const categoryOptions = categories.map(category => `<option value="${escapeAttr(category.name)}">${escapeHtml(category.name)}</option>`).join("");
  if (type === "custom") {
    return `<form class="enquiry-form custom-enquiry-form" data-enquiry-form="custom"><div class="enquiry-form-heading"><span class="eyebrow">Custom orders</span><h3>Tell us what you imagine.</h3></div><div class="enquiry-fields"><label>Name<input name="name" autocomplete="name" required></label><label>Email address<input name="email" type="email" autocomplete="email" required></label><label>WhatsApp number<input name="whatsapp" type="tel" autocomplete="tel" required></label><label>Product category<select name="category" required><option value="">Choose a category</option>${categoryOptions}</select></label><label class="enquiry-full">Customisation description<textarea name="message" rows="4" required placeholder="Share your idea, preferred colours, sizing or other details."></textarea></label><label class="enquiry-full">Reference image (optional)<input name="reference" type="file" accept="image/jpeg,image/png,image/webp"><span class="enquiry-file-preview" aria-live="polite">JPG, PNG or WebP; up to 12 MB. The image is not uploaded and must be attached manually when sending.</span></label></div><button class="button button-secondary" type="submit">SUBMIT ENQUIRY</button><p class="enquiry-note">Your message opens in WhatsApp or your email app. It is not stored by this website.</p></form>`;
  }
  return `<form class="enquiry-form contact-enquiry-form" data-enquiry-form="contact"><div class="enquiry-form-heading"><span class="eyebrow">Write to the studio</span><h3>Start a conversation.</h3></div><div class="enquiry-fields"><label>Name<input name="name" autocomplete="name" required></label><label>Email address<input name="email" type="email" autocomplete="email" required></label><label class="enquiry-full">Message<textarea name="message" rows="5" required></textarea></label></div><button class="button button-secondary" type="submit">SEND ENQUIRY</button><p class="enquiry-note">Your message opens in WhatsApp or your email app. It is not stored by this website.</p></form>`;
}

function renderSocialLinks(settings) {
  const socialItems = [
    ["instagram", "Instagram", "◎"],
    ["facebook", "Facebook", "f"],
    ["pinterest", "Pinterest", "P"]
  ].filter(([key]) => settings[key]);
  return socialItems.length
    ? socialItems.map(([key, label, icon]) => `<a href="${escapeAttr(safeHref(settings[key]))}" target="_blank" rel="noopener noreferrer" aria-label="${label}">${icon}<span>${label}</span></a>`).join("")
    : `<span class="footer-placeholder">Social links can be added in Store Settings.</span>`;
}

function bindEnquiryForms(settings) {
  $$(".enquiry-form").forEach(form => {
    const referenceInput = $('input[name="reference"]', form);
    if (referenceInput) {
      let previewUrl = "";
      const preview = $(".enquiry-file-preview", form);
      referenceInput.addEventListener("change", () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = "";
        const file = referenceInput.files[0];
        if (!file) {
          preview.textContent = "JPG, PNG or WebP; up to 12 MB. The image is not uploaded and must be attached manually when sending.";
          return;
        }
        if (!validateProductImage(file)) {
          referenceInput.value = "";
          return;
        }
        previewUrl = URL.createObjectURL(file);
        preview.innerHTML = `<img src="${escapeAttr(previewUrl)}" alt="Selected reference image preview"><span>${escapeHtml(file.name)} — attach it manually when sending.</span>`;
      });
    }
    form.addEventListener("submit", event => {
      event.preventDefault();
      const values = new FormData(form);
      const reference = values.get("reference");
      const details = [
        `Name: ${values.get("name")}`,
        `Email: ${values.get("email")}`,
        values.get("whatsapp") ? `WhatsApp: ${values.get("whatsapp")}` : "",
        values.get("category") ? `Category: ${values.get("category")}` : "",
        `Message: ${values.get("message")}`,
        reference instanceof File && reference.size ? `Reference image selected: ${reference.name} (please attach it manually).` : ""
      ].filter(Boolean).join("\n");
      const subject = values.get("category") ? `Custom order enquiry — ${values.get("category")}` : "Studio enquiry";
      const number = String(settings.whatsapp || "").replace(/\D/g, "");
      if (number) {
        window.open(`https://wa.me/${number}?text=${encodeURIComponent(`${subject}\n\n${details}`)}`, "_blank", "noopener,noreferrer");
        showToast("WhatsApp enquiry draft opened. Attach any reference image before sending.");
      } else if (settings.email) {
        window.location.href = `mailto:${encodeURIComponent(settings.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(details)}`;
        showToast("Email draft opened. Attach any reference image before sending.");
      } else {
        showToast("Add a studio WhatsApp number or email in Store Settings to enable enquiries.");
      }
    });
  });
}

async function renderStorefront() {
  const [storedSections, storedProducts, loadedSettings, storedCollections, downloads, categories] = await Promise.all([
    all("sections"), all("products", Boolean(cloud)), get("settings", "site"), all("collections"), all("downloads"), all("categories")
  ]);
  const settings = loadedSettings || DEFAULT_SITE_SETTINGS;
  const sections = storedSections.filter(section => section.visible).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const products = storedProducts.filter(isPublished);
  const shopCategories = [...new Set(products.map(product => product.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const visibleDownloads = downloads.filter(item => item.visible);
  const matchingProducts = catalogQuery
    ? products.filter(product => `${product.name} ${product.description || ""} ${product.category || ""}`.toLowerCase().includes(catalogQuery.toLowerCase()))
    : products;
  const shopMarkup = catalogQuery ? "" : `<section id="shop" class="section shop-section" style="background:#FFFFFF;color:#304A38"><div class="section-inner"><div class="section-heading"><div><span class="eyebrow">The collection</span><h2>Shop handmade pieces</h2></div><p>Each piece is made with care. Find something that feels like it belongs with you.</p></div><div class="shop-toolbar"><label class="shop-filter-field">Search the collection<input id="shop-query" type="search" placeholder="Search pieces"></label><label class="shop-filter-field">Category<select id="shop-category"><option value="">All categories</option>${shopCategories.map(category => `<option value="${escapeAttr(category)}">${escapeHtml(category)}</option>`).join("")}</select></label><label class="shop-filter-field">Sort by<select id="shop-sort"><option value="newest">Recently added</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option></select></label></div><div id="shop-product-grid" class="product-grid" aria-live="polite"></div></div></section>`;
  let shopInserted = false;
  let sectionMarkup = catalogQuery ? "" : sections.map(section => {
    const style = `background:${escapeAttr(storefrontColor(section.background, "background", "#F7F3E9"))};color:${escapeAttr(storefrontColor(section.color, "foreground", "#304A38"))}`;
    const bannerMarkup = section.banner?.url || section.banner?.blob
      ? `<img class="section-banner-image" style="object-position:${["center", "top", "bottom", "left", "right"].includes(section.banner.position) ? section.banner.position : "center"}" src="${escapeAttr(imageUrl(section.banner))}" alt="${escapeAttr(section.banner.alt || "")}">`
      : "";
    if (section.type === "hero") return `<section id="${escapeAttr(section.id)}" class="hero hero-layout-${escapeAttr(section.layout || "split")}" style="${style}">${bannerMarkup}<div class="hero-copy"><img class="hero-brand-symbol" src="assets/logo/kalpavriksha-emblem.png" alt="" aria-hidden="true"><span class="eyebrow">${escapeHtml(section.tagline || settings.tagline || DEFAULT_SITE_SETTINGS.tagline)}</span><h1>${escapeHtml(section.title)}</h1><p>${escapeHtml(section.description)}</p><div class="hero-actions"><a class="button button-primary" href="${escapeAttr(safeHref(section.buttonHref, "#shop"))}">${escapeHtml(section.buttonText || "Shop collection")}</a>${section.secondaryButtonText ? `<a class="button button-outline" href="${escapeAttr(safeHref(section.secondaryButtonHref))}">${escapeHtml(section.secondaryButtonText)}</a>` : ""}</div></div><div class="hero-image-placeholder" role="img" aria-label="A warm, handmade home interior"><span class="eyebrow">Made slowly. Made to last.</span><p>Thoughtful details, shaped by hand and inspired by home.</p></div></section>`;
    if (section.type === "about") return `<section id="${escapeAttr(section.id)}" class="section" style="${style}"><div class="section-inner section-about layout-${escapeAttr(section.layout || "split")}"><figure class="about-brand-board"><img src="assets/kalpavriksha-brand-board.png" alt="Kalpavriksha Studio lotus infinity logo in ivory and forest-green treatments" loading="lazy"></figure><div><span class="eyebrow">Our story</span><h2>${escapeHtml(section.title)}</h2><p class="muted">${escapeHtml(settings.about || section.description)}</p></div></div></section>`;
    if (section.type === "collections") {
      const collections = storedCollections.filter(collection => collection.visible !== false && (!(DEFAULT_CATEGORIES.includes(collection.id) || LEGACY_CATEGORY_COLLECTIONS.includes(collection.id)) || products.some(product => (product.collectionIds || []).includes(collection.id)))).sort((a, b) => (a.order || 0) - (b.order || 0));
      const markup = `<section id="${escapeAttr(section.id)}" class="section" style="${style}"><div class="section-inner"><div class="section-heading"><div><span class="eyebrow">Find your something</span><h2>${escapeHtml(section.title)}</h2></div><p>${escapeHtml(section.description)}</p></div><div class="collection-grid layout-${escapeAttr(section.layout || "cards")}">${collections.length ? collections.map(collection => { const destination = sections.find(item => item.visible && item.type === "products" && item.collectionId === collection.id); const hasProducts = destination && products.some(product => (product.collectionIds || []).includes(collection.id)); const subcategories = Array.isArray(collection.subcategories) ? collection.subcategories : []; return `<a id="collection-card-${escapeAttr(collection.id)}" class="collection-card" href="#${escapeAttr(hasProducts ? `collection-${collection.id}` : `collection-card-${collection.id}`)}"><span class="eyebrow">Explore</span><h3>${escapeHtml(collection.name)}</h3><p>${escapeHtml(collection.description || "")}</p>${subcategories.length ? `<ul class="collection-subcategories">${subcategories.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}</a>`; }).join("") : `<div class="empty-state">Collections will appear here when you add them in Studio admin.</div>`}</div></div></section>`;
      shopInserted = true;
      return markup + shopMarkup;
    }
    if (section.type === "products") {
      if (section.collectionId && !storedCollections.some(collection => collection.id === section.collectionId && collection.visible !== false)) return "";
      let selected = products;
      if (section.category) selected = selected.filter(product => product.category === section.category);
      if (section.collectionId) selected = selected.filter(product => (product.collectionIds || []).includes(section.collectionId));
      if (section.featuredOnly) selected = selected.filter(product => product.featured);
      if (section.bestsellerOnly) selected = selected.filter(product => product.bestseller);
      if (section.layout === "arrivals") selected = [...selected].sort((a, b) => b.updatedAt - a.updatedAt);
      selected = selected.slice(0, 8);
      if (!selected.length) return "";
      return `<section id="${escapeAttr(section.collectionId ? `collection-${section.collectionId}` : section.id)}" class="section" style="${style}"><div class="section-inner"><div class="section-heading"><div><span class="eyebrow">${section.featuredOnly ? "Studio favourites" : section.bestsellerOnly ? "Community favourites" : "Made with care"}</span><h2>${escapeHtml(section.title)}</h2></div><p>${escapeHtml(section.description)}</p></div><div class="product-grid layout-${escapeAttr(section.layout || "grid")}">${selected.map(productCard).join("")}</div></div></section>`;
    }
    if (section.type === "testimonials") return `<section id="${escapeAttr(section.id)}" class="section" style="${style}"><div class="section-inner testimonial"><span class="eyebrow">A note from our community</span><h2>${escapeHtml(section.title)}</h2><blockquote>“${escapeHtml(section.quote || section.description)}”</blockquote><span class="muted">${escapeHtml(section.attribution || "")}</span></div></section>`;
    if (section.type === "promo") return `<section id="${escapeAttr(section.id)}" class="section promo-section" style="${style}">${bannerMarkup}<div class="section-inner"><span class="eyebrow">A little something special</span><h2>${escapeHtml(section.title)}</h2><p class="muted">${escapeHtml(section.description)}</p>${section.buttonText ? `<a class="button button-primary" href="${escapeAttr(safeHref(section.buttonHref))}">${escapeHtml(section.buttonText)}</a>` : ""}${section.id === "custom-orders" ? `<p class="custom-order-note">Every custom creation begins with your imagination.</p>${renderEnquiryForm("custom", categories)}</div></section>` : `</div></section>`}`;
    if (section.type === "contact") {
      const email = section.email || settings.email;
      const phone = section.phone || settings.phone;
      const whatsapp = (section.whatsapp || settings.whatsapp || "").replace(/\D/g, "");
      return `<section id="${escapeAttr(section.id)}" class="contact-band" style="${style}"><div class="section-inner contact-layout"><div><span class="eyebrow">Get in touch</span><h2>${escapeHtml(section.title)}</h2><p class="muted">${escapeHtml(section.description)}</p><div class="contact-details">${email ? `<a href="mailto:${escapeAttr(email)}">${escapeHtml(email)}</a>` : `<span>Email details can be added in Store Settings.</span>`}${phone ? `<a href="tel:${escapeAttr(phone)}">${escapeHtml(phone)}</a>` : `<span>WhatsApp details can be added in Store Settings.</span>`}${whatsapp ? `<a href="https://wa.me/${escapeAttr(whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp the studio</a>` : ""}</div><div class="contact-socials">${renderSocialLinks(settings)}</div></div>${renderEnquiryForm("contact", categories)}</div></section>`;
    }
    if (section.type === "faq") {
      const faqs = (settings.faqs || []).filter(faq => faq.question && faq.answer);
      return faqs.length ? `<section id="${escapeAttr(section.id)}" class="section" style="${style}"><div class="section-inner"><span class="eyebrow">A little more information</span><h2>${escapeHtml(section.title)}</h2>${faqs.map(faq => `<details class="faq-item"><summary>${escapeHtml(faq.question)}</summary><p class="muted">${escapeHtml(faq.answer)}</p></details>`).join("")}</div></section>` : "";
    }
    if (section.type === "policy") {
      if (!settings.shippingPolicy && !settings.returnsPolicy) return "";
      return `<section id="${escapeAttr(section.id)}" class="section" style="${style}"><div class="section-inner"><h2>${escapeHtml(section.title)}</h2>${settings.shippingPolicy ? `<h3>Shipping</h3><p class="policy-copy">${escapeHtml(settings.shippingPolicy)}</p>` : ""}${settings.returnsPolicy ? `<h3>Returns</h3><p class="policy-copy">${escapeHtml(settings.returnsPolicy)}</p>` : ""}</div></section>`;
    }
    if (section.type === "downloads") {
      if (!visibleDownloads.length) return "";
      const downloadsMarkup = visibleDownloads.map(item => `<article class="product-card">${item.cover ? `<div class="product-image"><img src="${escapeAttr(imageUrl(item.cover))}" alt="${escapeAttr(item.cover.alt || item.name)}"></div>` : `<div class="product-image image-empty" role="img" aria-label="YOUR PRODUCT IMAGE HERE"><span>YOUR PRODUCT IMAGE HERE</span></div>`}<div class="product-info"><span class="tag">Digital download</span><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.description || "")}</p><span class="product-price">${money(item.price)}</span></div></article>`).join("");
      return `<section id="${escapeAttr(section.id)}" class="section" style="${style}"><div class="section-inner"><div class="section-heading"><div><span class="eyebrow">Digital collection</span><h2>${escapeHtml(section.title)}</h2></div><p>${escapeHtml(section.description)}</p></div><div class="product-grid">${downloadsMarkup}</div></div></section>`;
    }
    return "";
  }).join("");
  if (!catalogQuery && !shopInserted) sectionMarkup += shopMarkup;
  const searchResults = catalogQuery
    ? `<section id="search-results" class="section search-results" aria-live="polite"><div class="section-inner"><span class="eyebrow">Search results</span><h1 class="search-results-title">“${escapeHtml(catalogQuery)}”</h1>${matchingProducts.length ? `<div class="product-grid">${matchingProducts.map(productCard).join("")}</div>` : `<div class="empty-state">No pieces match that search. Try another term or browse the collections.</div>`}<button type="button" class="text-action clear-search" id="clear-search">Clear search</button></div></section>`
    : "";
  $("#storefront").innerHTML = searchResults + sectionMarkup;
  const sectionFor = type => sections.find(item => item.type === type);
  const collectionTarget = collectionId => {
    const collection = storedCollections.find(item => item.id === collectionId && item.visible !== false);
    if (!collection) return "#collections";
    const productSection = sections.find(item => item.type === "products" && item.collectionId === collectionId);
    const hasProducts = productSection && products.some(product => (product.collectionIds || []).includes(collectionId));
    return `#${hasProducts ? `collection-${collectionId}` : `collection-card-${collectionId}`}`;
  };
  const navigation = [
    { label: "Home", href: `#${escapeAttr(sectionFor("hero")?.id || "shop")}` },
    { label: "Shop", href: "#shop" },
    { label: "Collections", href: `#${escapeAttr(sectionFor("collections")?.id || "shop")}` },
    { label: "Our Story", href: `#${escapeAttr(sectionFor("about")?.id || "shop")}` },
    { label: "Brand Identity", href: "brand-identity.html" },
    { label: "Contact", href: `#${escapeAttr(sectionFor("contact")?.id || "shop")}` },
    { label: "Custom Order", href: "#custom-orders", className: "button button-primary nav-order-link" }
  ];
  $("#site-navigation").innerHTML = `${navigation.map(item => `<a class="${item.className || ""}" href="${item.href}">${item.label}</a>`).join("")}<!-- -->`;
  $$("#site-navigation a").forEach(link => link.addEventListener("click", () => {
    $("#site-navigation").classList.remove("open");
    $("#mobile-nav-toggle").setAttribute("aria-expanded", "false");
  }));
  $("#nav-admin-link")?.addEventListener("click", () => {
    $("#site-navigation").classList.remove("open");
    $("#mobile-nav-toggle").setAttribute("aria-expanded", "false");
    if (adminUnlocked) renderAdmin(currentPage);
    else showLogin();
  });
  bindEnquiryForms(settings);
  document.title = `${settings.name || "Kalpavriksha Studio"} | ${DEFAULT_SITE_SETTINGS.tagline}`;
  $(".footer-tagline").textContent = settings.tagline || DEFAULT_SITE_SETTINGS.tagline;
  $("#footer-navigation").innerHTML = navigation.filter(item => item.label !== "Custom Order").map(item => `<a href="${item.href}">${item.label}</a>`).join("");
  $("#footer-collections").innerHTML = storedCollections.filter(collection => collection.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0)).map(collection => `<a href="${collectionTarget(collection.id)}">${escapeHtml(collection.name)}</a>`).join("");
  $("#footer-contact").innerHTML = `${settings.email ? `<a href="mailto:${escapeAttr(settings.email)}">${escapeHtml(settings.email)}</a>` : `<span>Email can be added in Store Settings.</span>`}${settings.whatsapp ? `<a href="https://wa.me/${escapeAttr(String(settings.whatsapp).replace(/\D/g, ""))}" target="_blank" rel="noopener noreferrer">WhatsApp the studio</a>` : `<span>WhatsApp can be added in Store Settings.</span>`}`;
  $("#footer-social").innerHTML = renderSocialLinks(settings);
  $(".footer-copyright").textContent = `© ${new Date().getFullYear()} ${settings.name || "KALPAVRIKSHA STUDIO"}`;
  const shopQuery = $("#shop-query");
  if (shopQuery) {
    const renderShopProducts = () => {
      const query = shopQuery.value.trim().toLocaleLowerCase();
      const category = $("#shop-category").value;
      const sort = $("#shop-sort").value;
      const visible = products.filter(product => {
        const searchable = `${product.name} ${product.description || ""} ${product.shortDescription || ""} ${product.category || ""}`.toLocaleLowerCase();
        return (!query || searchable.includes(query)) && (!category || product.category === category);
      });
      if (sort === "price-low") visible.sort((a, b) => Number(a.salePrice || a.price) - Number(b.salePrice || b.price));
      else if (sort === "price-high") visible.sort((a, b) => Number(b.salePrice || b.price) - Number(a.salePrice || a.price));
      else if (sort === "name") visible.sort((a, b) => a.name.localeCompare(b.name));
      else visible.sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0));
      $("#shop-product-grid").innerHTML = visible.length
        ? visible.map(productCard).join("")
        : `<p class="empty-state">${products.length ? "No pieces match these filters. Try another search or category." : "New handmade pieces will be added here. Please check back soon."}</p>`;
    };
    shopQuery.addEventListener("input", renderShopProducts);
    $("#shop-category").addEventListener("change", renderShopProducts);
    $("#shop-sort").addEventListener("change", renderShopProducts);
    renderShopProducts();
  }
  if (catalogQuery) $("#clear-search").addEventListener("click", () => {
    catalogQuery = "";
    $("#site-search-input").value = "";
    renderStorefront();
  });
  await updateShopCounts();
}

async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 180000, hash: "SHA-256" }, key, 256);
  return [...new Uint8Array(bits)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

async function migrateLocalDataToCloud(force = false) {
  const marker = await localGet("settings", "firebase-import-v1");
  if (marker && !force) return;
  const stores = ["products", "privateProducts", "sections", "categories", "collections", "downloads", "settings"];
  const localRecords = {};
  let total = 0;
  for (const storeName of stores) {
    localRecords[storeName] = await localAll(storeName);
    total += storeName === "settings"
      ? localRecords[storeName].filter(item => item.id === "site").length
      : localRecords[storeName].length;
  }
  if (!total) return localSave("settings", { id: "firebase-import-v1", skipped: true });
  if (!confirm(`Copy ${total} local content records (including any locally stored image/PDF files) to Firebase? Existing cloud documents will never be overwritten. Your browser copy will remain unchanged.`)) {
    await localSave("settings", { id: "firebase-import-v1", skipped: true });
    showToast("Local data was not copied. The Firebase site will use its cloud records.");
    return;
  }
  let copied = 0;
  for (const storeName of stores) {
    const records = storeName === "settings" ? localRecords[storeName].filter(item => item.id === "site") : localRecords[storeName];
    for (const record of records) {
      const remote = await cloud.firestore.collection(storeName).doc(record.id).get();
      if (!remote.exists) {
        await save(storeName, record);
        copied++;
      }
    }
  }
  await localSave("settings", { id: "firebase-import-v1", complete: true, copied });
  showToast(`Copied ${copied} local records to Firebase. Local browser data was kept.`);
}

async function showLogin() {
  const credential = cloud ? null : await get("settings", "auth");
  const cloudLogin = Boolean(cloud);
  $("#storefront").hidden = true;
  $("#admin-app").hidden = false;
  document.body.classList.add("admin-mode");
  $("#admin-app").innerHTML = `<section class="login-wrap"><div class="login-card"><span class="eyebrow">Kalpavriksha Studio</span><h2>${cloudLogin ? "Admin sign in" : credential ? "Welcome back" : "Set your admin password"}</h2><p class="muted">${cloudLogin ? "Sign in with the Firebase admin account created for your studio." : credential ? "Enter your local admin password to manage your studio." : "Create a password to gate this dashboard on this browser."}</p><form id="login-form" class="form-grid">${cloudLogin ? `<div class="field full"><label for="admin-email">Admin email</label><input id="admin-email" type="email" required autocomplete="username"></div><div class="field full"><label for="admin-password">Admin password</label><input id="admin-password" type="password" required autocomplete="current-password"></div>` : `<div class="field full"><label for="admin-password">${credential ? "Admin password" : "Create password"}</label><input id="admin-password" type="password" minlength="8" required autocomplete="${credential ? "current-password" : "new-password"}"></div>${credential ? "" : `<div class="field full"><label for="confirm-password">Confirm password</label><input id="confirm-password" type="password" minlength="8" required autocomplete="new-password"></div>`}`}<div class="field full"><div class="notice">${cloudLogin ? "Firebase Authentication protects this dashboard. Only accounts listed in the Firestore admins collection can manage content." : "This local password only gates the dashboard. It is not server-side authentication and cannot protect data from someone with access to this browser or its files."}</div></div><div class="field full"><div class="form-actions"><button class="button button-outline" type="button" id="back-store">Back to website</button><button class="button button-primary" type="submit">${cloudLogin ? "Sign in" : credential ? "Unlock dashboard" : "Create password"}</button></div></div></form></div></section>`;
  $("#back-store").addEventListener("click", () => { window.location.href = "./index.html"; });
  $("#login-form").addEventListener("submit", async event => {
    event.preventDefault();
    try {
      const password = $("#admin-password").value;
      if (cloudLogin) {
        const signedIn = await cloud.auth.signInWithEmailAndPassword($("#admin-email").value.trim(), password);
        const admin = await cloud.firestore.collection("admins").doc(signedIn.user.uid).get();
        if (!admin.exists) {
          await cloud.auth.signOut();
          return showToast("This Firebase account is not authorized as a studio admin.");
        }
        await migrateLocalDataToCloud();
        await initialize();
      } else if (!credential) {
        if (password !== $("#confirm-password").value) return showToast("Passwords do not match.");
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const hash = await passwordHash(password, salt);
        await save("settings", { id: "auth", salt: [...salt], hash });
      } else {
        const hash = await passwordHash(password, new Uint8Array(credential.salt));
        if (hash !== credential.hash) return showToast("That password was not correct.");
      }
      adminUnlocked = true;
      await renderAdmin("overview");
    } catch (error) {
      console.error("Admin sign-in failed:", error);
      showToast(`Sign-in failed: ${error.message}`);
    }
  });
}

function showStorefront() {
  if (cloud && cloud.auth.currentUser) cloud.auth.signOut();
  $("#admin-app").hidden = true;
  $("#storefront").hidden = false;
  catalogQuery = "";
  $("#site-search-input").value = "";
  document.body.classList.remove("admin-mode");
  adminUnlocked = false;
  renderStorefront();
}

async function renderAdmin(page = currentPage) {
  currentPage = page;
  document.body.classList.add("admin-mode");
  $("#storefront").hidden = true;
  $("#admin-app").hidden = false;
  const nav = NAV_ITEMS.map(([key, title]) => `<button type="button" class="${key === page ? "active" : ""}" data-page="${key}">${escapeHtml(title)}</button>`).join("");
  $("#admin-app").innerHTML = `<aside class="admin-sidebar"><div class="admin-brand">Kalpavriksha<small>STUDIO ADMIN</small></div><nav class="admin-nav">${nav}</nav><div class="sidebar-bottom">${cloud ? "Firebase cloud · Admin authenticated" : "Local IndexedDB prototype · Not synced"}</div></aside><section class="admin-content" id="admin-content"></section>`;
  $$(".admin-nav button").forEach(button => button.addEventListener("click", () => {
    const target = button.dataset.page;
    if (target === "add") return openProductForm();
    if (target === "website-preview") {
      window.open(location.href, "_blank", "noopener,noreferrer");
      return;
    }
    renderAdmin(target);
  }));
  const content = $("#admin-content");
  if (page === "overview") await renderOverview(content);
  else if (["products", "drafts", "published"].includes(page)) await renderProducts(content, page);
  else if (page === "categories") await renderCategories(content);
  else if (page === "collections") await renderCollections(content);
  else if (page === "sections") await renderSections(content);
  else if (page === "images") await renderImages(content);
  else if (page === "downloads") await renderDownloads(content);
  else if (page === "settings") await renderSettings(content);
  else renderPlaceholder(content, page);
}

function pageHeader(title, subtitle, actions = "") {
  return `<header class="admin-top"><div><span class="eyebrow">Studio admin</span><h1>${title}</h1><p class="muted">${subtitle}</p></div><div class="admin-actions">${actions}<button class="button button-secondary button-small" id="preview-site" type="button">${cloud ? "Preview live website" : "Preview Website"}</button><button class="button button-outline button-small" id="admin-logout" type="button">Lock dashboard</button></div></header>`;
}

function bindLogout() {
  const button = $("#admin-logout");
  if (button) button.addEventListener("click", showStorefront);
  const preview = $("#preview-site");
  if (preview) preview.addEventListener("click", showStorefront);
}

async function renderOverview(target) {
  const [products, sections, categories] = await Promise.all([all("products"), all("sections"), all("categories")]);
  target.innerHTML = `${pageHeader("Dashboard overview", "A simple view of your shop and website content.", `<button class="button button-primary button-small" id="overview-add">＋ Add new product</button>`)}
    <div class="notice">${cloud ? "Firebase is connected. Saving products and content writes directly to Firestore; uploaded images use Firebase Storage. Changes appear live after saving." : "Cloud publishing is not configured in this workspace. Changes currently save only to this browser's IndexedDB and are not synced or backed up."}</div>
    <div class="stat-grid"><article class="stat-card"><span>Products</span><strong>${products.length}</strong></article><article class="stat-card"><span>Visible homepage blocks</span><strong>${sections.filter(section => section.visible).length}</strong></article><article class="stat-card"><span>Product categories</span><strong>${categories.length}</strong></article></div>
    <div class="panel"><div class="panel-heading"><h2>Quick start</h2></div><p class="muted">Add a product, upload its photographs, and choose whether it appears on the public homepage. Use homepage sections to edit, hide, duplicate, or reorder content.</p><div class="admin-actions"><button class="button button-primary button-small" data-shortcut="add">Add a product</button><button class="button button-outline button-small" data-shortcut="sections">Manage homepage</button><button class="button button-outline button-small" data-shortcut="products">View products</button></div></div>`;
  bindLogout();
  $("#overview-add").addEventListener("click", () => openProductForm());
  $$("[data-shortcut]", target).forEach(button => button.addEventListener("click", () => button.dataset.shortcut === "add" ? openProductForm() : renderAdmin(button.dataset.shortcut)));
}

function productValidationMessage(product, products = []) {
  if (!String(product.name || "").trim()) return "Add a product name before publishing.";
  if (!product.category) return "Choose a product category before publishing.";
  if (!String(product.description || "").trim()) return "Add a product description before publishing.";
  if (!Number.isFinite(Number(product.price)) || Number(product.price) <= 0) return "Enter a regular price greater than ₹0.";
  if (product.salePrice !== "" && (!Number.isFinite(Number(product.salePrice)) || Number(product.salePrice) <= 0 || Number(product.salePrice) >= Number(product.price))) return "The discount price must be greater than ₹0 and lower than the regular price.";
  if (!(product.collectionIds || []).length) return "Choose at least one public collection for this product.";
  if (product.sku && products.some(item => item.id !== product.id && item.sku && String(item.sku).toLowerCase() === String(product.sku).toLowerCase())) return "That SKU is already used by another product.";
  return "";
}

function dateLabel(timestamp) {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

async function setProductStatus(product, status) {
  if (status === "published") {
    const message = productValidationMessage(product, await all("products"));
    if (message) return showToast(message);
  }
  const updated = { ...product, status, visible: status === "published", updatedAt: Date.now() };
  await save("products", updated);
  await renderStorefront();
  await renderAdmin(currentPage);
  showToast(status === "published" ? "Product published on the website." : "Product saved as a draft and hidden from customers.");
}

async function renderProducts(target, page = "products") {
  const allProducts = await all("products");
  const products = allProducts.filter(product => page === "drafts" ? productStatus(product) === "draft" : page === "published" ? isPublished(product) : true);
  const categories = await all("categories");
  const title = page === "drafts" ? "Draft products" : page === "published" ? "Published products" : "All products";
  const description = page === "drafts" ? "Continue editing unpublished products, or preview before publishing." : page === "published" ? "Products currently visible to customers." : "Create, preview, publish, and update your catalogue.";
  target.innerHTML = `${pageHeader(title, description, `<button class="button button-primary button-small" id="product-add">＋ Add new product</button>`)}
    <div class="panel"><div class="product-list-toolbar"><label class="field"><span>Search products</span><input id="product-search" type="search" placeholder="Name, SKU, or brand"></label><label class="field"><span>Category</span><select id="product-category-filter"><option value="">All categories</option>${categories.map(category => `<option value="${escapeAttr(category.name)}">${escapeHtml(category.name)}</option>`).join("")}</select></label><label class="field"><span>Sort by</span><select id="product-sort"><option value="newest">Recently updated</option><option value="oldest">Oldest added</option><option value="name">Name A–Z</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
      <div class="panel-heading"><h2>${title} <span class="muted">(${products.length})</span></h2></div>
      ${products.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Date added</th><th>Actions</th></tr></thead><tbody id="product-table-body">${products.map(product => {
    const currentStatus = productStatus(product);
    const price = Number(product.salePrice) > 0 && Number(product.salePrice) < Number(product.price) ? product.salePrice : product.price;
    return `<tr data-product-row data-name="${escapeAttr(`${product.name} ${product.sku || ""} ${product.brand || ""}`.toLowerCase())}" data-category="${escapeAttr(product.category || "")}" data-status="${currentStatus}" data-created="${Number(product.createdAt || product.updatedAt || 0)}" data-price="${Number(price) || 0}"><td><div class="table-product">${productPhoto(product, "table-thumb")}<span><strong>${escapeHtml(product.name || "Untitled draft")}</strong>${product.sku ? `<small>SKU ${escapeHtml(product.sku)}</small>` : ""}</span></div></td><td>${escapeHtml(product.category || "—")}</td><td>${money(price)}</td><td>${product.madeToOrder ? "Made to order" : product.soldOut || Number(product.stock || 0) < 1 ? "Out of stock" : Number(product.stock || 0)}</td><td><span class="status-pill status-${currentStatus}">${currentStatus}</span></td><td>${dateLabel(product.createdAt || product.updatedAt)}</td><td><div class="row-actions"><button class="button button-quiet button-small" data-action="edit" data-id="${escapeAttr(product.id)}">Edit</button><button class="button button-quiet button-small" data-action="preview" data-id="${escapeAttr(product.id)}">Preview</button><button class="button button-quiet button-small" data-action="${currentStatus === "published" ? "unpublish" : "publish"}" data-id="${escapeAttr(product.id)}">${currentStatus === "published" ? "Unpublish" : "Publish"}</button><button class="button button-quiet button-small" data-action="duplicate" data-id="${escapeAttr(product.id)}">Duplicate</button><button class="button button-danger button-small" data-action="delete" data-id="${escapeAttr(product.id)}">Delete</button></div></td></tr>`;
  }).join("")}<tr id="product-no-results" hidden><td colspan="7">No products match these filters.</td></tr></tbody></table></div>` : `<div class="empty-state">No ${page === "drafts" ? "drafts" : page === "published" ? "published products" : "products"} yet. Add a product to get started.</div>`}</div>`;
  bindLogout();
  $("#product-add").addEventListener("click", () => openProductForm());
  const filterRows = () => {
    const query = $("#product-search").value.trim().toLowerCase();
    const category = $("#product-category-filter").value;
    const rows = $$("[data-product-row]", target);
    const visible = rows.filter(row => {
      const match = row.dataset.name.includes(query) && (!category || row.dataset.category === category);
      row.hidden = !match;
      return match;
    });
    const sort = $("#product-sort").value;
    visible.sort((a, b) => sort === "name" ? a.dataset.name.localeCompare(b.dataset.name)
      : sort === "oldest" ? Number(a.dataset.created) - Number(b.dataset.created)
      : sort === "price-low" ? Number(a.dataset.price) - Number(b.dataset.price)
      : sort === "price-high" ? Number(b.dataset.price) - Number(a.dataset.price)
      : Number(b.dataset.created) - Number(a.dataset.created));
    visible.forEach(row => $("#product-table-body").insertBefore(row, $("#product-no-results")));
    $("#product-no-results").hidden = visible.length > 0;
  };
  $("#product-search").addEventListener("input", filterRows);
  $("#product-category-filter").addEventListener("change", filterRows);
  $("#product-sort").addEventListener("change", filterRows);
  $$("[data-action]", target).forEach(button => button.addEventListener("click", async () => {
    const product = await get("products", button.dataset.id);
    if (!product) return;
    if (button.dataset.action === "edit") return openProductForm(product);
    if (button.dataset.action === "preview") return openProductDetails(product.id);
    if (button.dataset.action === "publish") return setProductStatus(product, "published");
    if (button.dataset.action === "unpublish") return setProductStatus(product, "draft");
    if (button.dataset.action === "duplicate") {
      const copy = { ...product, id: id(), name: `${product.name} (copy)`, status: "draft", visible: false, createdAt: Date.now(), updatedAt: Date.now() };
      await save("products", copy);
      const privateRecord = await get("privateProducts", product.id);
      if (privateRecord) await save("privateProducts", { ...privateRecord, id: copy.id });
      await renderAdmin(currentPage);
      showToast("Product duplicated as a draft.");
      return;
    }
    if (button.dataset.action === "delete" && confirm(`Permanently delete "${product.name}"? This cannot be undone.`)) {
      await remove("products", product.id);
      await remove("privateProducts", product.id);
      await renderStorefront();
      await renderAdmin(currentPage);
      showToast("Product deleted.");
    }
  }));
}

async function renderCategories(target) {
  const [categories, productRecords] = await Promise.all([all("categories"), all("products")]);
  target.innerHTML = `${pageHeader("Product categories", "Create, rename, and remove categories used to organize products.")}
    <div class="panel"><div class="panel-heading"><h2>Add category</h2></div><form id="category-form" class="admin-actions"><input class="category-input" aria-label="New category name" placeholder="Category name" required><button class="button button-primary button-small">Add category</button></form></div>
    <div class="panel"><div class="panel-heading"><h2>Categories <span class="muted">(${categories.length})</span></h2></div>${categories.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Name</th><th>Products</th><th>Actions</th></tr></thead><tbody>${categories.map(category => { const count = productRecords.filter(product => product.category === category.name).length; return `<tr><td>${escapeHtml(category.name)}</td><td>${count}</td><td><div class="row-actions"><button class="button button-quiet button-small" data-category-edit="${escapeAttr(category.id)}">Rename</button><button class="button button-danger button-small" data-category="${escapeAttr(category.id)}" data-name="${escapeAttr(category.name)}">Delete</button></div></td></tr>`; }).join("")}</tbody></table></div>` : `<div class="empty-state">Add categories to organize your products.</div>`}</div>`;
  bindLogout();
  $("#category-form").addEventListener("submit", async event => {
    event.preventDefault();
    const name = $(".category-input").value.trim();
    if (!name) return;
    if (categories.some(category => category.name.toLowerCase() === name.toLowerCase())) return showToast("That category already exists.");
    await save("categories", { id: id(), name });
    showToast("Category added.");
    renderAdmin("categories");
  });
  $$("[data-category-edit]", target).forEach(button => button.addEventListener("click", async () => {
    const category = await get("categories", button.dataset.categoryEdit);
    if (!category) return;
    const name = prompt("Enter the new category name:", category.name)?.trim();
    if (!name || name === category.name) return;
    if (categories.some(item => item.id !== category.id && item.name.toLowerCase() === name.toLowerCase())) return showToast("That category already exists.");
    const products = await all("products");
    for (const product of products.filter(item => item.category === category.name)) await save("products", { ...product, category: name, updatedAt: Date.now() });
    await save("categories", { ...category, name });
    await renderStorefront();
    await renderAdmin("categories");
    showToast("Category renamed.");
  }));
  $$("[data-category]", target).forEach(button => button.addEventListener("click", async () => {
    if (!confirm(`Delete category "${button.dataset.name}"? Products in it will be marked uncategorized.`)) return;
    const products = await all("products");
    if (cloud) {
      for (const product of products.filter(item => item.category === button.dataset.name)) await save("products", { ...product, category: "" });
      await remove("categories", button.dataset.category);
    } else {
      const tx = db.transaction(["products", "categories"], "readwrite");
      products.filter(product => product.category === button.dataset.name).forEach(product => {
        product.category = "";
        tx.objectStore("products").put(product);
      });
      tx.objectStore("categories").delete(button.dataset.category);
      await transactionDone(tx);
    }
    showToast("Category deleted.");
    await renderStorefront();
    renderAdmin("categories");
  }));
}

async function renderCollections(target) {
  const collections = (await all("collections")).sort((a, b) => (a.order || 0) - (b.order || 0));
  target.innerHTML = `${pageHeader("Manage collections", "Create named collections, edit their subcategories, control visibility, and curate their products.", `<button class="button button-primary button-small" id="collection-add">＋ Add collection</button>`)}
    <div class="panel"><div class="panel-heading"><h2>Collections (${collections.length})</h2></div>${collections.length ? collections.map((collection, index) => `<article class="section-editor"><span class="drag-handle">#${index + 1}</span><div class="section-meta"><h3>${escapeHtml(collection.name)}</h3><p>${escapeHtml(collection.description || "No description")} · ${Array.isArray(collection.subcategories) && collection.subcategories.length ? `${collection.subcategories.length} subcategories · ` : ""}${collection.visible === false ? "Hidden" : "Visible"}</p></div><div class="section-actions"><button class="button button-quiet button-small" data-collection-move="${escapeAttr(collection.id)}" data-offset="-1" ${index === 0 ? "disabled" : ""}>↑</button><button class="button button-quiet button-small" data-collection-move="${escapeAttr(collection.id)}" data-offset="1" ${index === collections.length - 1 ? "disabled" : ""}>↓</button><button class="button button-quiet button-small" data-collection-edit="${escapeAttr(collection.id)}">Edit</button><button class="button button-quiet button-small" data-collection-toggle="${escapeAttr(collection.id)}">${collection.visible === false ? "Show" : "Hide"}</button><button class="button button-danger button-small" data-collection-delete="${escapeAttr(collection.id)}">Delete</button></div></article>`).join("") : `<div class="empty-state">No collections yet. Add one to start curating products.</div>`}</div><dialog id="collection-dialog" class="modal"></dialog>`;
  bindLogout();
  $("#collection-add").addEventListener("click", () => openCollectionForm());
  $$("[data-collection-edit]", target).forEach(button => button.addEventListener("click", async () => openCollectionForm(await get("collections", button.dataset.collectionEdit))));
  $$("[data-collection-toggle]", target).forEach(button => button.addEventListener("click", async () => {
    const collection = await get("collections", button.dataset.collectionToggle);
    await save("collections", { ...collection, visible: collection.visible === false });
    renderAdmin("collections");
    renderStorefront();
    showToast("Collection visibility updated.");
  }));
  $$("[data-collection-move]", target).forEach(button => button.addEventListener("click", async () => {
    const from = collections.findIndex(item => item.id === button.dataset.collectionMove);
    const to = from + Number(button.dataset.offset);
    if (to < 0 || to >= collections.length) return;
    [collections[from], collections[to]] = [collections[to], collections[from]];
    for (const [order, item] of collections.entries()) await save("collections", { ...item, order });
    renderAdmin("collections");
  }));
  $$("[data-collection-delete]", target).forEach(button => button.addEventListener("click", async () => {
    const collection = await get("collections", button.dataset.collectionDelete);
    if (!confirm(`Delete the "${collection.name}" collection? Its products will remain in the catalog.`)) return;
    await remove("collections", collection.id);
    const products = await all("products");
    for (const product of products.filter(item => (item.collectionIds || []).includes(collection.id))) {
      await save("products", { ...product, collectionIds: product.collectionIds.filter(collectionId => collectionId !== collection.id) });
    }
    const sections = await all("sections");
    for (const section of sections.filter(item => item.collectionId === collection.id)) await remove("sections", section.id);
    await normalizeCollectionOrder();
    showToast("Collection deleted.");
    renderAdmin("collections");
    renderStorefront();
  }));
}

async function normalizeCollectionOrder() {
  const collections = (await all("collections")).sort((a, b) => (a.order || 0) - (b.order || 0));
  for (const [order, collection] of collections.entries()) await save("collections", { ...collection, order });
}

async function openCollectionForm(collection = null) {
  const dialog = $("#collection-dialog") || document.createElement("dialog");
  if (!dialog.isConnected) { dialog.id = "collection-dialog"; dialog.className = "modal"; document.body.append(dialog); }
  const data = collection || { id: id(), name: "", description: "", subcategories: [], visible: true, order: (await all("collections")).length };
  dialog.innerHTML = `<div class="modal-inner"><div class="modal-head"><h2>${collection ? "Edit collection" : "Add collection"}</h2><button class="icon-button" type="button" data-close>×</button></div><form id="collection-form" class="form-grid"><div class="field full"><label for="collection-name">Collection name</label><input id="collection-name" name="name" value="${escapeAttr(data.name)}" required></div><div class="field full"><label for="collection-description">Description</label><textarea id="collection-description" name="description">${escapeHtml(data.description || "")}</textarea></div><div class="field full"><label for="collection-subcategories">Subcategories (one per line)</label><textarea id="collection-subcategories" name="subcategories" rows="5" placeholder="Add one subcategory per line">${escapeHtml((data.subcategories || []).join("\n"))}</textarea><small>These appear as an editorial list on the collection card.</small></div><div class="field full"><label class="switchline"><input type="checkbox" name="visible" ${data.visible !== false ? "checked" : ""}> Show on the website</label></div><div class="field full"><div class="form-actions"><button type="button" class="button button-outline" data-close>Cancel</button><button class="button button-primary">Save collection</button></div></div></form></div>`;
  $$("[data-close]", dialog).forEach(button => button.addEventListener("click", () => dialog.close()));
  $("#collection-form", dialog).addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get("name").trim();
    const existing = (await all("collections")).find(item => item.id !== data.id && item.name.toLowerCase() === name.toLowerCase());
    if (existing) return showToast("A collection with that name already exists.");
    const description = form.get("description").trim();
    const subcategories = [...new Set(String(form.get("subcategories") || "").split(/\r?\n/).map(item => item.trim()).filter(Boolean))];
    await save("collections", { ...data, name, description, subcategories, visible: form.has("visible") });
    if (!collection) {
      await save("sections", { id: id(), type: "products", title: name, description, visible: true, background: "#F0EBDD", color: "#244B38", layout: "grid", collectionId: data.id, order: (await all("sections")).length });
    } else {
      const sections = await all("sections");
      for (const item of sections.filter(section => section.collectionId === data.id)) {
        await save("sections", { ...item, title: name, description });
      }
    }
    dialog.close();
    renderAdmin("collections");
    renderStorefront();
    showToast("Collection saved.");
  });
  if (!dialog.open) dialog.showModal();
}

function sectionTypeLabel(type) {
  return ({ hero: "Hero", about: "About", collections: "Collections", products: "Product collection", testimonials: "Testimonials", promo: "Promotion", contact: "Contact", faq: "FAQs", policy: "Policies", downloads: "Digital products" })[type] || type;
}

async function renderSections(target) {
  const sections = await all("sections");
  sections.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  target.innerHTML = `${pageHeader("Homepage sections", "Drag blocks to rearrange. Hidden blocks remain saved and can be shown again.", `<button class="button button-primary button-small" id="section-add">＋ Add section</button>`)}
    <div class="notice">Section order, content, visibility and colors save automatically when you make a change.</div>
    <div id="section-list">${sections.map(section => `<article class="section-editor" draggable="true" data-section="${escapeAttr(section.id)}">
      <span class="drag-handle" aria-label="Drag to reorder">⠿</span><div class="section-meta"><h3>${escapeHtml(section.title || sectionTypeLabel(section.type))}</h3><p>${sectionTypeLabel(section.type)} · ${section.visible ? "Visible" : "Hidden"} · ${escapeHtml(section.layout || "standard")}</p></div>
      <div class="section-actions"><button class="button button-quiet button-small" data-section-action="edit" data-id="${escapeAttr(section.id)}">Edit</button><button class="button button-quiet button-small" data-section-action="toggle" data-id="${escapeAttr(section.id)}">${section.visible ? "Hide" : "Show"}</button><button class="button button-quiet button-small" data-section-action="duplicate" data-id="${escapeAttr(section.id)}">Duplicate</button><button class="button button-danger button-small" data-section-action="delete" data-id="${escapeAttr(section.id)}">Delete</button></div>
    </article>`).join("") || `<div class="empty-state">No homepage sections. Add one to get started.</div>`}</div>
    <dialog id="section-dialog" class="modal"></dialog>`;
  bindLogout();
  $("#section-add").addEventListener("click", () => openSectionForm());
  $$("[data-section-action]", target).forEach(button => button.addEventListener("click", async () => {
    const section = await get("sections", button.dataset.id);
    if (!section) return;
    if (button.dataset.sectionAction === "edit") openSectionForm(section);
    if (button.dataset.sectionAction === "toggle") {
      section.visible = !section.visible;
      await save("sections", section);
      renderAdmin("sections");
      renderStorefront();
    }
    if (button.dataset.sectionAction === "duplicate") {
      await save("sections", { ...section, id: id(), title: `${section.title || sectionTypeLabel(section.type)} (copy)`, order: sections.length });
      showToast("Section duplicated.");
      renderAdmin("sections");
    }
    if (button.dataset.sectionAction === "delete" && confirm(`Delete the "${section.title || sectionTypeLabel(section.type)}" section?`)) {
      await remove("sections", section.id);
      showToast("Section deleted.");
      renderAdmin("sections");
      renderStorefront();
    }
  }));
  const list = $("#section-list");
  $$(".section-editor", list).forEach(row => {
    row.addEventListener("dragstart", event => { draggedSection = row; event.dataTransfer.effectAllowed = "move"; });
    row.addEventListener("dragover", event => { event.preventDefault(); });
    row.addEventListener("drop", async event => {
      event.preventDefault();
      if (!draggedSection || draggedSection === row) return;
      const rect = row.getBoundingClientRect();
      list.insertBefore(draggedSection, event.clientY < rect.top + rect.height / 2 ? row : row.nextSibling);
      await saveSectionOrder(list);
      draggedSection = null;
    });
    row.addEventListener("dragend", () => { draggedSection = null; });
  });
}

async function saveSectionOrder(list) {
  for (const [order, row] of $$(".section-editor", list).entries()) {
    const section = await get("sections", row.dataset.section);
    if (section) await save("sections", { ...section, order });
  }
  renderStorefront();
}

async function openSectionForm(section = null) {
  const dialog = $("#section-dialog") || document.createElement("dialog");
  if (!dialog.isConnected) { dialog.id = "section-dialog"; dialog.className = "modal"; document.body.append(dialog); }
  const categories = await all("categories");
  const data = section || { id: id(), type: "products", title: "", description: "", visible: true, background: "#FAF8F0", color: "#244B38", layout: "grid", category: "", featuredOnly: false };
  dialog.innerHTML = `<div class="modal-inner"><div class="modal-head"><h2>${section ? "Edit section" : "Add homepage section"}</h2><button class="icon-button" type="button" data-close aria-label="Close">×</button></div>
    <form id="section-form" class="form-grid">
      <div class="field"><label for="section-type">Block type</label><select id="section-type" name="type">${["hero","about","collections","products","testimonials","promo","contact","faq","policy","downloads"].map(type => `<option value="${type}" ${data.type === type ? "selected" : ""}>${sectionTypeLabel(type)}</option>`).join("")}</select></div>
      <div class="field"><label for="section-layout">Layout</label><select id="section-layout" name="layout">${["standard","grid","feature","split","cards","arrivals","center","band"].map(layout => `<option ${data.layout === layout ? "selected" : ""}>${layout}</option>`).join("")}</select></div>
      <div class="field full"><label for="section-title">Heading</label><input id="section-title" name="title" value="${escapeAttr(data.title)}" required></div>
      <div class="field full"><label for="section-description">Description</label><textarea id="section-description" name="description">${escapeHtml(data.description || "")}</textarea></div>
      <div class="field" data-hero><label for="section-tagline">Hero tagline</label><input id="section-tagline" name="tagline" value="${escapeAttr(data.tagline || "")}"></div>
      <div class="field" data-hero><label for="section-button-text">Primary button text</label><input id="section-button-text" name="buttonText" value="${escapeAttr(data.buttonText || "")}" placeholder="Explore collections"></div>
      <div class="field" data-hero><label for="section-button-href">Primary button link</label><input id="section-button-href" name="buttonHref" value="${escapeAttr(data.buttonHref || "#collections")}"></div>
      <div class="field" data-hero><label for="section-secondary-text">Secondary button text</label><input id="section-secondary-text" name="secondaryButtonText" value="${escapeAttr(data.secondaryButtonText || "")}"></div>
      <div class="field" data-hero><label for="section-secondary-href">Secondary button link</label><input id="section-secondary-href" name="secondaryButtonHref" value="${escapeAttr(data.secondaryButtonHref || "#about")}"></div>
      <div class="field" data-promo><label for="promo-button-text">Promotion button text</label><input id="promo-button-text" name="buttonText" value="${escapeAttr(data.buttonText || "")}"></div>
      <div class="field" data-promo><label for="promo-button-href">Promotion button link</label><input id="promo-button-href" name="buttonHref" value="${escapeAttr(data.buttonHref || "#")}"></div>
      <div class="field full" data-banner><label>Homepage banner (optional)</label><div class="image-drop"><p>Upload an image from your computer; no image is preloaded.</p><input id="section-banner" type="file" accept="image/*"><div id="section-banner-preview" class="banner-preview">${data.banner ? `<img src="${escapeAttr(imageUrl(data.banner))}" alt="${escapeAttr(data.banner.alt || "")}">` : "No banner uploaded"}</div><label for="section-banner-alt">Image alt text</label><input id="section-banner-alt" name="bannerAlt" value="${escapeAttr(data.banner?.alt || "")}"><label for="section-banner-position">Banner image position</label><select id="section-banner-position" name="bannerPosition">${["center","top","bottom","left","right"].map(position => `<option value="${position}" ${data.banner?.position === position ? "selected" : ""}>${position}</option>`).join("")}</select></div>${data.banner ? `<label class="switchline"><input type="checkbox" name="removeBanner"> Remove current banner</label>` : ""}</div>
      <div class="field" data-product-section><label for="section-category">Product category (optional)</label><select id="section-category" name="category"><option value="">All categories</option>${categories.map(category => `<option value="${escapeAttr(category.name)}" ${data.category === category.name ? "selected" : ""}>${escapeHtml(category.name)}</option>`).join("")}</select></div>
      <div class="field" data-product-section><label for="section-collection">Collection (optional)</label><select id="section-collection" name="collectionId"><option value="">All collections</option>${(await all("collections")).map(collection => `<option value="${escapeAttr(collection.id)}" ${data.collectionId === collection.id ? "selected" : ""}>${escapeHtml(collection.name)}</option>`).join("")}</select></div>
      <div class="field" data-product-section><label class="switchline"><input type="checkbox" name="featuredOnly" ${data.featuredOnly ? "checked" : ""}> Featured products only</label><label class="switchline"><input type="checkbox" name="bestsellerOnly" ${data.bestsellerOnly ? "checked" : ""}> Bestselling products only</label></div>
      <div class="field" data-testimonial><label for="section-quote">Testimonial quote</label><textarea id="section-quote" name="quote">${escapeHtml(data.quote || "")}</textarea></div>
      <div class="field" data-testimonial><label for="section-attribution">Attribution</label><input id="section-attribution" name="attribution" value="${escapeAttr(data.attribution || "")}"></div>
      <div class="field" data-contact><label for="section-email">Contact email (optional)</label><input id="section-email" name="email" type="email" value="${escapeAttr(data.email || "")}"></div>
      <div class="field" data-contact><label for="section-phone">Contact phone (optional)</label><input id="section-phone" name="phone" value="${escapeAttr(data.phone || "")}"></div>
      <div class="field" data-contact><label for="section-whatsapp">WhatsApp number (optional)</label><input id="section-whatsapp" name="whatsapp" value="${escapeAttr(data.whatsapp || "")}"></div>
      <div class="field"><label for="section-background">Background color</label><input id="section-background" name="background" type="color" value="${escapeAttr(data.background || "#FAF8F0")}"></div>
      <div class="field"><label for="section-color">Text color</label><input id="section-color" name="color" type="color" value="${escapeAttr(data.color || "#244B38")}"></div>
      <div class="field full"><label class="switchline"><input name="visible" type="checkbox" ${data.visible ? "checked" : ""}> Show this section on the website</label></div>
      <div class="field full"><div class="form-actions"><button class="button button-outline" type="button" data-close>Cancel</button><button class="button button-primary" type="submit">Save section</button></div></div>
    </form></div>`;
  const typeInput = $("#section-type", dialog);
  const updateFields = () => {
    const groups = [
      ["[data-product-section]", typeInput.value === "products"],
      ["[data-testimonial]", typeInput.value === "testimonials"],
      ["[data-contact]", typeInput.value === "contact"],
      ["[data-hero]", typeInput.value === "hero"],
      ["[data-promo]", typeInput.value === "promo"],
      ["[data-banner]", ["hero", "promo"].includes(typeInput.value)]
    ];
    groups.forEach(([selector, active]) => $$(selector, dialog).forEach(element => {
      element.hidden = !active;
      $$("input,textarea,select", element).forEach(input => input.disabled = !active);
    }));
  };
  typeInput.addEventListener("change", updateFields);
  $("#section-banner", dialog).addEventListener("change", event => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 12 * 1024 * 1024) return showToast("Choose an image under 12 MB.");
    data.banner = { id: id(), name: file.name, type: file.type, blob: file, alt: $("#section-banner-alt", dialog).value.trim() };
    $("#section-banner-preview", dialog).innerHTML = `<img src="${escapeAttr(URL.createObjectURL(file))}" alt="${escapeAttr(data.banner.alt)}">`;
  });
  $$('input[name="removeBanner"]', dialog).forEach(input => input.addEventListener("change", () => {
    if (input.checked && !confirm("Remove this homepage banner when you save?")) input.checked = false;
  }));
  updateFields();
  $$("[data-close]", dialog).forEach(button => button.addEventListener("click", () => dialog.close()));
  $("#section-form", dialog).addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const saved = { ...data, type: form.get("type"), title: form.get("title").trim(), description: form.get("description").trim(), layout: form.get("layout"), tagline: form.get("tagline") || "", buttonText: form.get("buttonText") || "", buttonHref: form.get("buttonHref") || "", secondaryButtonText: form.get("secondaryButtonText") || "", secondaryButtonHref: form.get("secondaryButtonHref") || "", category: form.get("category") || "", collectionId: form.get("collectionId") || "", featuredOnly: form.has("featuredOnly"), bestsellerOnly: form.has("bestsellerOnly"), quote: form.get("quote") || "", attribution: form.get("attribution") || "", email: form.get("email") || "", phone: form.get("phone") || "", whatsapp: form.get("whatsapp") || "", background: form.get("background"), color: form.get("color"), visible: form.has("visible") };
    saved.banner = form.has("removeBanner") ? null : data.banner ? { ...data.banner, alt: form.get("bannerAlt") || "", position: form.get("bannerPosition") || "center" } : null;
    if (!section) saved.order = (await all("sections")).length;
    await save("sections", saved);
    dialog.close();
    showToast("Homepage section saved.");
    renderAdmin("sections");
    renderStorefront();
  });
  if (!dialog.open) dialog.showModal();
}

async function renderImages(target) {
  const [products, sections, downloads] = await Promise.all([all("products"), all("sections"), all("downloads")]);
  const productEntries = products.flatMap(product => (product.images || []).map(image => ({ name: product.name, image, action: "product", recordId: product.id })));
  const bannerEntries = sections.filter(section => section.banner).map(section => ({ name: `${section.title} banner`, image: section.banner, action: "section", recordId: section.id }));
  const coverEntries = downloads.filter(item => item.cover).map(item => ({ name: `${item.name} cover`, image: item.cover, action: "download", recordId: item.id }));
  const entries = [...productEntries, ...bannerEntries, ...coverEntries];
  target.innerHTML = `${pageHeader("Image library", "Review product photos, homepage banners, and digital product covers.", `<button class="button button-primary button-small" id="image-upload">Upload image</button>`)}
    <div class="notice">${cloud ? "Images are stored in Firebase Storage. Public site photos use public-read site-media paths; source files should also be kept safely." : "Cloud image storage is not configured. Local image blobs stay in this browser only; keep original source files and do not treat this as cloud backup."}</div>
    <div class="panel"></div>`;
  bindLogout();
  const imageGrid = entries.map(({ name, image, action, recordId }) => `<div class="image-library-card"><div class="product-image">${image.url || image.blob ? `<img src="${escapeAttr(imageUrl(image))}" alt="${escapeAttr(image.alt || name)}">` : "Empty placeholder"}</div><div class="product-info"><strong>${escapeHtml(name)}</strong><p>${escapeHtml(image.alt || "Alt text not set")}</p><button class="button button-quiet button-small" data-edit-image="${action}" data-id="${escapeAttr(recordId)}">Edit image</button></div></div>`).join("");
  const panel = $(".panel", target);
  panel.innerHTML = `<div class="panel-heading"><h2>All site images (${entries.length})</h2></div>${entries.length ? `<div class="image-library-grid">${imageGrid}</div>` : `<div class="empty-state">No photographs or banners yet. Upload them later in a product or homepage section editor.</div>`}`;
  $("#image-upload").addEventListener("click", () => openProductForm());
  $$("[data-edit-image]", target).forEach(button => button.addEventListener("click", async () => {
    if (button.dataset.editImage === "product") return openProductForm(await get("products", button.dataset.id));
    if (button.dataset.editImage === "section") return openSectionForm(await get("sections", button.dataset.id));
    if (button.dataset.editImage === "download") return openDownloadForm(await get("downloads", button.dataset.id));
  }));
}

async function renderDownloads(target) {
  const downloads = await all("downloads");
  target.innerHTML = `${pageHeader("Digital products", "Manage ebook details, covers, and PDF files. PDFs remain admin-private in Firebase Storage.", `<button class="button button-primary button-small" id="download-add">＋ Add digital product</button>`)}
    <div class="notice">${cloud ? "PDFs upload to a private Firebase Storage path and are accessible to admins only." : "PDFs are stored in local IndexedDB in this prototype; this is not private cloud file storage."}</div>
    <div class="panel"><div class="panel-heading"><h2>Downloads (${downloads.length})</h2></div>${downloads.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Title</th><th>Price</th><th>PDF</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>${downloads.map(item => `<tr><td>${escapeHtml(item.name)}</td><td>${money(item.price)}</td><td>${escapeHtml(item.fileName || "No PDF")}</td><td>${item.visible ? "Published" : "Unpublished"}</td><td><div class="row-actions"><button class="button button-quiet button-small" data-download-edit="${escapeAttr(item.id)}">Edit</button><button class="button button-danger button-small" data-download-delete="${escapeAttr(item.id)}">Delete</button></div></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty-state">No digital products yet. Add a PDF whenever you're ready.</div>`}</div><dialog id="download-dialog" class="modal"></dialog>`;
  bindLogout();
  $("#download-add").addEventListener("click", () => openDownloadForm());
  $$("[data-download-edit]", target).forEach(button => button.addEventListener("click", async () => openDownloadForm(await get("downloads", button.dataset.downloadEdit))));
  $$("[data-download-delete]", target).forEach(button => button.addEventListener("click", async () => {
    const item = await get("downloads", button.dataset.downloadDelete);
    if (confirm(`Permanently delete "${item.name}" and its PDF?`)) {
      await remove("downloads", item.id);
      showToast("Digital product deleted.");
      renderAdmin("downloads");
    }
  }));
}

async function openDownloadForm(item = null) {
  const dialog = $("#download-dialog") || document.createElement("dialog");
  if (!dialog.isConnected) { dialog.id = "download-dialog"; dialog.className = "modal"; document.body.append(dialog); }
  const data = item ? structuredClone(item) : { id: id(), name: "", description: "", price: "", visible: true, cover: null, fileName: "", fileType: "application/pdf", fileBlob: null };
  dialog.innerHTML = `<div class="modal-inner"><div class="modal-head"><h2>${item ? "Edit digital product" : "Add digital product"}</h2><button class="icon-button" data-close type="button">×</button></div><form id="download-form" class="form-grid"><div class="field full"><label for="download-name">Title</label><input id="download-name" name="name" value="${escapeAttr(data.name)}" required></div><div class="field full"><label for="download-description">Description</label><textarea id="download-description" name="description">${escapeHtml(data.description || "")}</textarea></div><div class="field"><label for="download-price">Price (₹)</label><input id="download-price" type="number" min="0" step="1" name="price" value="${escapeAttr(data.price)}" required></div><div class="field full"><label>PDF file</label><div class="image-drop"><p>${escapeHtml(data.fileName || "No PDF uploaded")}</p><input id="download-file" type="file" accept="application/pdf,.pdf" ${item ? "" : "required"}></div></div><div class="field full"><label>Cover image (optional)</label><div class="image-drop"><input id="download-cover" type="file" accept="image/*"><div id="download-cover-preview">${data.cover ? `<img class="download-cover-preview" src="${escapeAttr(imageUrl(data.cover))}" alt="${escapeAttr(data.cover.alt || "")}">` : "No cover uploaded"}</div><input name="coverAlt" placeholder="Cover image alt text" value="${escapeAttr(data.cover?.alt || "")}"></div>${data.cover ? `<label class="switchline"><input type="checkbox" name="removeCover"> Delete cover image</label>` : ""}</div><div class="field full"><label class="switchline"><input type="checkbox" name="visible" ${data.visible ? "checked" : ""}> Publish digital product</label></div><div class="field full"><div class="form-actions"><button type="button" class="button button-outline" data-close>Cancel</button><button class="button button-primary">Save digital product</button></div></div></form></div>`;
  $("#download-file", dialog).addEventListener("change", event => {
    const file = event.target.files[0];
    if (file && (file.type !== "application/pdf" || file.size > 100 * 1024 * 1024)) {
      event.target.value = "";
      showToast("Choose a PDF smaller than 100 MB.");
      return;
    }
    data.fileBlob = file || data.fileBlob;
    data.fileName = file?.name || data.fileName;
    data.fileType = file?.type || data.fileType;
  });
  $("#download-cover", dialog).addEventListener("change", event => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 12 * 1024 * 1024) return showToast("Choose an image under 12 MB.");
    data.cover = { id: id(), name: file.name, type: file.type, blob: file, alt: "" };
    $("#download-cover-preview", dialog).innerHTML = `<img class="download-cover-preview" src="${escapeAttr(URL.createObjectURL(file))}" alt="">`;
  });
  $$('input[name="removeCover"]', dialog).forEach(input => input.addEventListener("change", () => {
    if (input.checked && !confirm("Delete this cover image when you save?")) input.checked = false;
  }));
  $$("[data-close]", dialog).forEach(button => button.addEventListener("click", () => dialog.close()));
  $("#download-form", dialog).addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!data.fileBlob && !data.filePath) return showToast("Upload a PDF before saving.");
    if (data.cover) data.cover.alt = form.get("coverAlt").trim();
    if (form.has("removeCover")) data.cover = null;
    await save("downloads", { ...data, name: form.get("name").trim(), description: form.get("description").trim(), price: Number(form.get("price")), visible: form.has("visible") });
    dialog.close();
    showToast("Digital product saved.");
    renderAdmin("downloads");
  });
  if (!dialog.open) dialog.showModal();
}

async function renderSettings(target) {
  const settings = { ...DEFAULT_SITE_SETTINGS, ...(await get("settings", "site")) };
  const faqText = (settings.faqs || []).map(item => `${item.question} | ${item.answer}`).join("\n");
  target.innerHTML = `${pageHeader("Website settings", "Update the studio name and contact details shown across your website.")}
    <div class="notice">${cloud ? "Firebase connected. Saving updates Firestore immediately; the storefront reads the saved content." : "Firebase is not configured in this workspace. Saving is local to this browser and does not publish to other devices."}</div>
    <div class="panel"><div class="panel-heading"><h2>Website content and contact</h2></div><form id="settings-form" class="form-grid">
      <div class="field"><label for="site-name">Studio name</label><input id="site-name" name="name" value="${escapeAttr(settings.name)}" required></div>
      <div class="field"><label for="site-tagline">Tagline</label><input id="site-tagline" name="tagline" value="${escapeAttr(settings.tagline)}"></div>
      <div class="field"><label for="site-email">Contact email</label><input id="site-email" name="email" type="email" value="${escapeAttr(settings.email || "")}"></div>
      <div class="field"><label for="site-phone">Contact phone</label><input id="site-phone" name="phone" value="${escapeAttr(settings.phone || "")}"></div>
      <div class="field"><label for="site-whatsapp">WhatsApp number (include country code)</label><input id="site-whatsapp" name="whatsapp" value="${escapeAttr(settings.whatsapp || "")}"></div>
      <div class="field"><label for="site-instagram">Instagram URL</label><input id="site-instagram" name="instagram" value="${escapeAttr(settings.instagram || "")}" placeholder="https://instagram.com/yourstudio"></div>
      <div class="field"><label for="site-facebook">Facebook URL</label><input id="site-facebook" name="facebook" value="${escapeAttr(settings.facebook || "")}"></div>
      <div class="field"><label for="site-pinterest">Pinterest URL</label><input id="site-pinterest" name="pinterest" value="${escapeAttr(settings.pinterest || "")}"></div>
      <div class="field full"><label for="site-address">Address or service area</label><textarea id="site-address" name="address">${escapeHtml(settings.address || "")}</textarea></div>
      <div class="field full"><label for="site-about">About Us text</label><textarea id="site-about" name="about">${escapeHtml(settings.about || "")}</textarea><small>Overrides the About section description when set.</small></div>
      <div class="field full"><label for="site-faqs">FAQs (one per line: Question | Answer)</label><textarea id="site-faqs" name="faqs">${escapeHtml(faqText)}</textarea></div>
      <div class="field full"><label for="site-shipping">Shipping policy</label><textarea id="site-shipping" name="shippingPolicy">${escapeHtml(settings.shippingPolicy || "")}</textarea></div>
      <div class="field full"><label for="site-returns">Returns policy</label><textarea id="site-returns" name="returnsPolicy">${escapeHtml(settings.returnsPolicy || "")}</textarea></div>
      <div class="field full"><label for="site-footer">Footer text</label><input id="site-footer" name="footer" value="${escapeAttr(settings.footer || "")}"></div>
      <div class="field full"><div class="form-actions"><button class="button button-primary">Save website settings</button></div></div>
    </form></div>
    ${cloud ? `<div class="panel"><h2>Firebase Authentication</h2><p class="muted">Admin sign-in and password resets are managed through Firebase Authentication. Firestore content writes are restricted by the deployed rules.</p><button class="button button-outline button-small" id="cloud-import">Import local prototype data</button></div>` : `<div class="panel"><div class="panel-heading"><h2>Change local admin password</h2></div><form id="password-form" class="form-grid"><div class="field"><label for="new-password">New password (at least 8 characters)</label><input id="new-password" type="password" minlength="8" required></div><div class="field"><label for="new-password-confirm">Confirm new password</label><input id="new-password-confirm" type="password" minlength="8" required></div><div class="field full"><div class="form-actions"><button class="button button-outline">Update password</button></div></div></form><div class="notice">This password is only a local dashboard gate, not production authentication.</div></div>`}
    <div class="panel"><h2>Firebase cloud setup</h2><p class="muted">${cloud ? "The configured public Firebase app is active. Review firestore.rules and storage.rules in the Firebase Console before production use." : "A Firebase project may exist, but this workspace has no public web-app config yet. Configure firebase-config.js with the project's Web App config, deploy firebase.json and the rules, then test sign-in, reads, writes, and Storage from the hosted site. Until then, cloud saving and uploads are disabled."}</p></div>`;
  bindLogout();
  $("#cloud-import")?.addEventListener("click", () => migrateLocalDataToCloud(true));
  $("#settings-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const faqs = form.get("faqs").split(/\r?\n/).map(line => {
      const separator = line.indexOf("|");
      return separator < 0 ? null : { question: line.slice(0, separator).trim(), answer: line.slice(separator + 1).trim() };
    }).filter(item => item && item.question && item.answer);
    await save("settings", {
      ...settings, id: "site", name: form.get("name").trim(), tagline: form.get("tagline").trim(),
      email: form.get("email").trim(), phone: form.get("phone").trim(), whatsapp: form.get("whatsapp").trim(),
      address: form.get("address").trim(), instagram: form.get("instagram").trim(), facebook: form.get("facebook").trim(),
      pinterest: form.get("pinterest").trim(), about: form.get("about").trim(), faqs,
      shippingPolicy: form.get("shippingPolicy").trim(), returnsPolicy: form.get("returnsPolicy").trim(),
      footer: form.get("footer").trim()
    });
    showToast(cloud ? "Website content saved to Firestore." : "Website content saved in this browser (not published).");
    renderStorefront();
  });
  $("#password-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const first = $("#new-password").value;
    if (first !== $("#new-password-confirm").value) return showToast("Passwords do not match.");
    const salt = crypto.getRandomValues(new Uint8Array(16));
    await save("settings", { id: "auth", salt: [...salt], hash: await passwordHash(first, salt) });
    event.currentTarget.reset();
    showToast("Local admin password updated.");
  });
}

function renderPlaceholder(target, page) {
  const title = page === "orders" ? "Orders" : "Customer enquiries";
  const details = page === "orders"
    ? "Orders need a checkout and order-processing service. This local website does not currently accept payments or store orders."
    : "Enquiries need a contact form service or a configured email endpoint. Use the contact email in Website settings for now.";
  target.innerHTML = `${pageHeader(title, details)}<div class="panel"><div class="empty-state"><h3>${title} aren't connected yet</h3><p>${details}</p></div></div>`;
  bindLogout();
}

async function openProductForm(product = null) {
  const [categories, collections, privateRecord] = await Promise.all([
    all("categories"), all("collections"), product ? get("privateProducts", product.id) : Promise.resolve(null)
  ]);
  const dialog = $("#product-dialog");
  const data = product ? structuredClone(product) : {
    id: id(), name: "", category: "", description: "", shortDescription: "", sku: "", brand: "",
    images: [], mainImage: "", price: "", salePrice: "", sizes: "", colors: "", materials: "",
    dimensions: "", careInstructions: "", stock: 0, customization: "", shipping: "",
    featured: false, bestseller: false, soldOut: false, madeToOrder: false, status: "draft",
    visible: false, createdAt: Date.now()
  };
  data.costPrice = privateRecord?.costPrice ?? "";
  let images = (data.images || []).map(image => ({ ...image }));
  const visibleCollections = collections.filter(collection => collection.visible !== false);
  dialog.innerHTML = `<div class="modal-inner product-form-modal"><div class="modal-head"><div><span class="eyebrow">${product ? "Catalogue editor" : "New catalogue entry"}</span><h2>${product ? "Edit product" : "Add new product"}</h2></div><button class="icon-button" type="button" data-product-close aria-label="Close">×</button></div>
    <div class="notice">${cloud ? "Cloud mode is active: product photos upload to Firebase Storage when you save; only published products are public-readable." : "Local prototype: product details and images save in this browser only. They are not synced, backed up, or secured as a cloud database."}</div>
    <form id="product-form" class="form-grid">
      <section class="form-section field full"><h3>Product information</h3><div class="form-grid">
        <div class="field"><label for="product-name">Product name *</label><input id="product-name" name="name" value="${escapeAttr(data.name || "")}" autocomplete="off"></div>
        <div class="field"><label for="product-category">Product category *</label><select id="product-category" name="category"><option value="">Choose category</option>${categories.map(category => `<option value="${escapeAttr(category.name)}" ${data.category === category.name ? "selected" : ""}>${escapeHtml(category.name)}</option>`).join("")}</select></div>
        <div class="field"><label for="product-sku">Product SKU</label><input id="product-sku" name="sku" value="${escapeAttr(data.sku || "")}" placeholder="Optional unique code"></div>
        <div class="field"><label for="product-brand">Brand name</label><input id="product-brand" name="brand" value="${escapeAttr(data.brand || "KALPAVRIKSHA STUDIO")}"></div>
        <div class="field full"><label for="product-short-description">Short description</label><input id="product-short-description" name="shortDescription" maxlength="180" value="${escapeAttr(data.shortDescription || "")}" placeholder="A brief line shown on product cards"></div>
        <div class="field full"><label for="product-description">Product description *</label><textarea id="product-description" name="description" rows="4" placeholder="Describe the piece, its story, and what makes it special.">${escapeHtml(data.description || "")}</textarea></div>
      </div></section>
      <section class="form-section field full"><h3>Collections</h3><p class="field-help">Choose at least one collection to publish this product on the public website.</p><div class="collection-checks">${visibleCollections.map(collection => `<label class="switchline"><input type="checkbox" name="collectionIds" value="${escapeAttr(collection.id)}" ${(data.collectionIds || []).includes(collection.id) ? "checked" : ""}> ${escapeHtml(collection.name)}</label>`).join("") || `<span class="muted">Create a collection first.</span>`}</div></section>
      <section class="form-section field full"><h3>Product photographs</h3><p class="field-help">Add JPG, PNG, or WebP images up to 12 MB each. Main image, gallery order, and alt descriptions are set below. Images are optional while drafting.</p><div class="image-drop"><label for="product-images" class="button button-quiet button-small">Choose product images</label><input id="product-images" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple><div class="image-list" id="product-image-list"></div></div></section>
      <section class="form-section field full"><h3>Pricing (INR)</h3><div class="form-grid">
        <div class="field"><label for="product-price">Regular price (₹) *</label><input id="product-price" name="price" type="number" min="1" step="1" value="${escapeAttr(data.price ?? "")}"></div>
        <div class="field"><label for="product-sale">Discount price (₹)</label><input id="product-sale" name="salePrice" type="number" min="1" step="1" value="${escapeAttr(data.salePrice || "")}" placeholder="Optional, below regular price"></div>
        <div class="field"><label for="product-cost">Cost price (private)</label><input id="product-cost" name="costPrice" type="number" min="0" step="1" value="${escapeAttr(data.costPrice)}"><small>Stored separately and admin-only in configured Firebase rules.</small></div>
      </div></section>
      <section class="form-section field full"><h3>Product variations and care</h3><div class="form-grid">
        <div class="field"><label for="product-sizes">Available sizes</label><input id="product-sizes" name="sizes" value="${escapeAttr(data.sizes || "")}" placeholder="S, M, L or One size"></div>
        <div class="field"><label for="product-colors">Available colours</label><input id="product-colors" name="colors" value="${escapeAttr(data.colors || "")}" placeholder="Ivory, sage, forest green"></div>
        <div class="field"><label for="product-materials">Materials used</label><input id="product-materials" name="materials" value="${escapeAttr(data.materials || "")}"></div>
        <div class="field"><label for="product-dimensions">Product dimensions</label><input id="product-dimensions" name="dimensions" value="${escapeAttr(data.dimensions || "")}" placeholder="Length × width × height"></div>
        <div class="field"><label for="product-custom">Customisation options</label><textarea id="product-custom" name="customization">${escapeHtml(data.customization || "")}</textarea></div>
        <div class="field"><label for="product-care">Care instructions</label><textarea id="product-care" name="careInstructions">${escapeHtml(data.careInstructions || "")}</textarea></div>
        <div class="field full"><label for="product-shipping">Shipping information</label><textarea id="product-shipping" name="shipping">${escapeHtml(data.shipping || "")}</textarea></div>
      </div></section>
      <section class="form-section field full"><h3>Inventory and publishing</h3><div class="form-grid">
        <div class="field"><label for="product-stock">Stock quantity</label><input id="product-stock" name="stock" type="number" min="0" step="1" value="${escapeAttr(data.stock ?? 0)}"></div>
        <div class="field"><label>Availability</label><span id="product-availability-state" class="status-pill"></span><p class="field-help">Availability updates from stock quantity, made-to-order, and sold-out settings.</p></div>
        <div class="field full"><label class="switchline"><input name="madeToOrder" type="checkbox" ${data.madeToOrder ? "checked" : ""}> Made to order (available even when stock is zero)</label><label class="switchline"><input name="soldOut" type="checkbox" ${data.soldOut ? "checked" : ""}> Mark as sold out</label><label class="switchline"><input name="featured" type="checkbox" ${data.featured ? "checked" : ""}> Feature this product</label><label class="switchline"><input name="bestseller" type="checkbox" ${data.bestseller ? "checked" : ""}> Mark as bestselling</label></div>
      </div><p class="field-help">Scheduled publication is not configured. Publish now or keep this product as a draft.</p></section>
      <div class="field full product-form-actions"><button class="button button-outline" type="button" data-product-close>Close</button><button class="button button-quiet" type="button" id="product-preview">Preview product</button><button class="button button-secondary" type="button" id="product-save-draft">Save as draft</button>${isPublished(data) ? `<button class="button button-quiet" type="button" id="product-unpublish">Unpublish</button>` : ""}<button class="button button-primary" type="button" id="product-publish">Publish product</button></div>
    </form></div>`;
  const paintImages = () => {
    $("#product-image-list", dialog).innerHTML = images.length ? images.map((image, index) => `<div class="image-tile" draggable="true" data-gallery-image="${escapeAttr(image.id)}"><img src="${escapeAttr(imageUrl(image))}" alt="${escapeAttr(image.alt || data.name || `Product photo ${index + 1}`)}"><input class="image-alt-input" aria-label="Image alt text" placeholder="Image description (alt text)" value="${escapeAttr(image.alt || "")}" data-image-alt="${escapeAttr(image.id)}"><label class="main-image-label"><input type="radio" name="mainImage" value="${escapeAttr(image.id)}" ${image.id === data.mainImage || (!data.mainImage && index === 0) ? "checked" : ""}> Main product image</label><input class="image-replace-input" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" data-replace-input="${escapeAttr(image.id)}"><button class="image-replace-button" type="button" data-replace-image="${escapeAttr(image.id)}">Replace</button><button class="image-remove-button" type="button" data-remove-image="${escapeAttr(image.id)}" aria-label="Remove image">Remove</button></div>`).join("") : `<span class="muted">No product photos yet. Add them now or return later.</span>`;
    $$("[data-remove-image]", dialog).forEach(button => button.addEventListener("click", () => {
      if (!confirm("Remove this photo from the product? Save the product to keep this change.")) return;
      const removed = images.find(image => image.id === button.dataset.removeImage);
      if (removed?.blob instanceof Blob) URL.revokeObjectURL(imageUrl(removed));
      images = images.filter(image => image.id !== button.dataset.removeImage);
      if (data.mainImage === button.dataset.removeImage) data.mainImage = images[0]?.id || "";
      paintImages();
    }));
    $$('input[name="mainImage"]', dialog).forEach(input => input.addEventListener("change", () => { data.mainImage = input.value; paintImages(); }));
    $$("[data-image-alt]", dialog).forEach(input => input.addEventListener("input", () => {
      const image = images.find(item => item.id === input.dataset.imageAlt);
      if (image) image.alt = input.value;
    }));
    $$("[data-replace-image]", dialog).forEach(button => button.addEventListener("click", () => $(`[data-replace-input="${button.dataset.replaceImage}"]`, dialog).click()));
    $$("[data-replace-input]", dialog).forEach(input => input.addEventListener("change", () => {
      const file = input.files[0];
      input.value = "";
      if (!file) return;
      const image = images.find(item => item.id === input.dataset.replaceInput);
      if (!image) return;
      const validation = validateProductImage(file);
      if (validation) return showToast(validation);
      if (image.blob instanceof Blob) URL.revokeObjectURL(imageUrl(image));
      imageObjectUrls.delete(image);
      image.name = file.name;
      image.type = file.type;
      image.blob = file;
      delete image.url;
      delete image.storagePath;
      paintImages();
    }));
    let draggedImage = null;
    $$("[data-gallery-image]", dialog).forEach(tile => {
      tile.addEventListener("dragstart", () => { draggedImage = tile.dataset.galleryImage; });
      tile.addEventListener("dragover", event => event.preventDefault());
      tile.addEventListener("drop", event => {
        event.preventDefault();
        const from = images.findIndex(image => image.id === draggedImage);
        const to = images.findIndex(image => image.id === tile.dataset.galleryImage);
        if (from < 0 || to < 0 || from === to) return;
        const [moved] = images.splice(from, 1);
        images.splice(to, 0, moved);
        paintImages();
      });
    });
  };
  paintImages();
  $("#product-form", dialog).addEventListener("submit", event => event.preventDefault());
  $("#product-images", dialog).addEventListener("change", event => {
    for (const file of [...event.target.files]) {
      const validation = validateProductImage(file);
      if (validation) { showToast(validation); continue; }
      images.push({ id: id(), name: file.name, type: file.type, blob: file, alt: "" });
    }
    if (!data.mainImage && images.length) data.mainImage = images[0].id;
    event.target.value = "";
    paintImages();
  });
  $$("[data-product-close]", dialog).forEach(button => button.addEventListener("click", () => dialog.close()));
  const form = $("#product-form", dialog);
  const updateAvailability = () => {
    const madeToOrder = form.elements.madeToOrder.checked;
    const soldOut = form.elements.soldOut.checked;
    const stock = Number(form.elements.stock.value || 0);
    const label = soldOut ? "Sold out" : madeToOrder ? "Made to order" : stock > 0 ? "In stock" : "Out of stock";
    const availability = $("#product-availability-state", dialog);
    availability.textContent = label;
    availability.className = `status-pill ${label === "Out of stock" || label === "Sold out" ? "status-draft" : "status-published"}`;
  };
  ["stock", "madeToOrder", "soldOut"].forEach(name => form.elements[name].addEventListener("input", updateAvailability));
  ["madeToOrder", "soldOut"].forEach(name => form.elements[name].addEventListener("change", updateAvailability));
  updateAvailability();
  const collectProduct = status => {
    const values = new FormData(form);
    const selectedImages = images.map(image => ({ ...image }));
    const mainImage = values.get("mainImage") || selectedImages[0]?.id || "";
    return {
      id: data.id, name: String(values.get("name") || "").trim(), category: String(values.get("category") || ""),
      description: String(values.get("description") || "").trim(), shortDescription: String(values.get("shortDescription") || "").trim(),
      sku: String(values.get("sku") || "").trim(), brand: String(values.get("brand") || "").trim(),
      collectionIds: values.getAll("collectionIds"), images: selectedImages, mainImage,
      price: values.get("price") ? Number(values.get("price")) : "", salePrice: values.get("salePrice") ? Number(values.get("salePrice")) : "",
      sizes: String(values.get("sizes") || "").trim(), colors: String(values.get("colors") || "").trim(),
      materials: String(values.get("materials") || "").trim(), dimensions: String(values.get("dimensions") || "").trim(),
      careInstructions: String(values.get("careInstructions") || "").trim(), stock: Math.max(0, Number(values.get("stock") || 0)),
      customization: String(values.get("customization") || "").trim(), shipping: String(values.get("shipping") || "").trim(),
      featured: values.has("featured"), bestseller: values.has("bestseller"), soldOut: values.has("soldOut"),
      madeToOrder: values.has("madeToOrder"), status, visible: status === "published",
      createdAt: product?.createdAt || Date.now(), updatedAt: Date.now()
    };
  };
  const persistProduct = async status => {
    const saved = collectProduct(status);
    if (!saved.name) return showToast("Enter a product name first.");
    if (saved.salePrice !== "" && (!Number.isFinite(saved.salePrice) || saved.salePrice <= 0 || saved.salePrice >= Number(saved.price))) return showToast("The discount price must be greater than ₹0 and lower than the regular price.");
    if (status === "published") {
      const validation = productValidationMessage(saved, await all("products"));
      if (validation) return showToast(validation);
    }
    const privateCostPrice = form.elements.costPrice.value === "" ? "" : Number(form.elements.costPrice.value);
    if (privateCostPrice !== "" && (!Number.isFinite(privateCostPrice) || privateCostPrice < 0)) return showToast("Enter a valid private cost price.");
    if (privateCostPrice === "") await remove("privateProducts", saved.id);
    else await save("privateProducts", { id: saved.id, costPrice: privateCostPrice, updatedAt: Date.now() });
    await save("products", saved);
    dialog.close();
    await renderStorefront();
    if (adminUnlocked) await renderAdmin(currentPage === "add" ? "products" : currentPage);
    showToast(status === "published" ? "Product published on the website." : "Draft saved. It is not visible to customers.");
  };
  $("#product-save-draft").addEventListener("click", () => persistProduct("draft"));
  $("#product-publish").addEventListener("click", () => persistProduct("published"));
  $("#product-unpublish")?.addEventListener("click", () => persistProduct("draft"));
  $("#product-preview").addEventListener("click", () => renderProductDetails(collectProduct("draft"), true));
  if (!dialog.open) dialog.showModal();
}

function validateProductImage(file) {
  const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  if (!allowedTypes.has(file.type)) return `${file.name} must be a JPG, PNG, or WebP image.`;
  if (file.size > 12 * 1024 * 1024) return `${file.name} is larger than 12 MB.`;
  return "";
}

$("#admin-entry")?.addEventListener("click", async () => {
  if (adminUnlocked) return renderAdmin(currentPage);
  await showLogin();
});
$$("[data-home]").forEach(link => link.addEventListener("click", event => {
  event.preventDefault();
  showStorefront();
  window.scrollTo({ top: 0, behavior: "smooth" });
}));
(async function start() {
  try {
    if (!("indexedDB" in window) || !crypto.subtle) throw new Error("This browser does not support the local database or secure password hashing required by the prototype.");
    bindBrandLogos();
    await setupFirebase();
    db = await openDatabase();
    await initialize();
if (window.location.pathname.endsWith("/admin.html")) await showLogin(); else bindShopControls();
    if (!window.location.pathname.endsWith("/admin.html")) await renderStorefront();
  } catch (error) {
    console.error("Could not start Kalpavriksha Studio:", error);
    $("#storefront").innerHTML = `<section class="section"><div class="section-inner"><h1>We couldn't connect to the website data.</h1><p class="muted">${escapeHtml(error.message)} Check the Firebase web config, SDK network access, and Firestore read rules, then try again.</p></div></section>`;
    showToast("Website data could not be loaded.");
  }
})();
