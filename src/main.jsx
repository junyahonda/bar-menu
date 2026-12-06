import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Martini,
  ScanLine,
  SlidersHorizontal,
  Bookmark,
  ArrowUpRight,
  ArrowRight,
  Camera,
  Upload,
  FileText,
  Check,
  ShieldCheck,
  ChevronRight,
  X,
  Plus,
  Pencil,
  Heart,
  History,
  Trash2,
  RotateCcw,
  LoaderCircle,
  CheckCircle2,
  Image,
  LockKeyhole,
  Download,
} from "lucide-react";
import {
  defaultProfile,
  SPIRITS,
  FLAVORS,
  SAMPLES,
  parseMenu,
  rankDrinks,
} from "./engine";
import { readStored, writeStored } from "./storage";
import { recognizeMenu } from "./ocr";
import { ocrErrorMessage } from "./ocr";
import {
  MAX_MENU_TEXT,
  MENU_LENGTH_MESSAGE,
  meaningfulDrinkName,
} from "./menu-input";
import { navigationState } from "./navigation";
import "./style.css";

function GlassArt({ small = false }) {
  return (
    <svg
      className={small ? "glass-art small" : "glass-art"}
      viewBox="0 0 350 290"
      aria-hidden="true"
    >
      <ellipse cx="181" cy="259" rx="111" ry="13" className="art-shadow" />
      <circle cx="176" cy="135" r="111" className="art-orbit" />
      <circle cx="176" cy="135" r="88" className="art-orbit dashed" />
      <path d="M84 66h184L176 173z" className="art-glass" />
      <path d="m102 86 74 87 75-87z" className="art-drink" />
      <path d="M176 173v78m-43 0h86" className="art-stem" />
      <path d="m203 94 52-78" className="art-pick" />
      <circle cx="225" cy="63" r="13" className="art-olive" />
      <circle cx="225" cy="63" r="4" className="art-pimento" />
      <path
        d="m66 117 4 10 10 4-10 4-4 10-4-10-10-4 10-4zm223 39 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"
        className="art-spark"
      />
      <path d="M103 75h108" className="art-shine" />
    </svg>
  );
}
function App() {
  const [age, setAge] = useState(() => readStored("age", null));
  const [view, setView] = useState(() =>
    navigationState(age === "accepted" ? window.history.state : null),
  );
  const viewRef = useRef(view);
  const { tab } = view;
  const [profile, setProfile] = useState(() => {
    const p = readStored("profile", null);
    return p &&
      Array.isArray(p.preferred) &&
      Array.isArray(p.avoid) &&
      Array.isArray(p.flavors)
      ? { ...defaultProfile, ...p }
      : defaultProfile;
  });
  const [favorites, setFavorites] = useState(() => {
    const v = readStored("favorites", []);
    return Array.isArray(v) ? v : [];
  });
  const [history, setHistory] = useState(() => {
    const v = readStored("history", []);
    return Array.isArray(v) ? v : [];
  });
  const menu = history.find((item) => item.id === view.menuId) || null;
  const edit = view.edit
    ? view.edit.id
      ? menu?.drinks.find((drink) => drink.id === view.edit.id)
      : { name: "", description: "", price: "" }
    : null;
  const [mode, setMode] = useState("photo"),
    [text, setText] = useState(""),
    [menuName, setMenuName] = useState(""),
    [busy, setBusy] = useState(false),
    [progress, setProgress] = useState({ progress: 0, status: "" }),
    [error, setError] = useState(""),
    [toast, setToast] = useState(""),
    [install, setInstall] = useState(null);
  const cameraRef = useRef(),
    uploadRef = useRef(),
    dialogRef = useRef();
  const save = (key, value) => {
    const ok = writeStored(key, value);
    if (!ok)
      setToast(
        "Phone storage is unavailable or full. Changes will last for this visit only.",
      );
    return ok;
  };
  useEffect(() => {
    window.history.replaceState({ nightcap: viewRef.current }, "");
    const pop = (event) => {
      const next = navigationState(event.state);
      viewRef.current = next;
      setView(next);
      setError("");
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  const navigate = (changes) => {
    const next = { ...viewRef.current, ...changes };
    if (JSON.stringify(next) === JSON.stringify(viewRef.current)) return;
    window.history.pushState({ nightcap: next }, "");
    viewRef.current = next;
    setView(next);
    setError("");
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const openEditor = (drink) =>
    navigate({ edit: drink.id ? { id: drink.id } : { create: true } });
  const closeEditor = () => {
    if (viewRef.current.edit) window.history.back();
  };
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(""), 6000);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstall(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    if (
      "serviceWorker" in navigator &&
      (location.hostname === "menu.junyahonda.com" ||
        location.hostname === "localhost")
    )
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);
  useEffect(() => {
    if (edit) {
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
    } else dialogRef.current?.close();
  }, [edit]);
  const changeTab = (value) => {
    navigate({ tab: value, edit: null });
    setError("");
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const accept = (value) => {
    save("age", value ? "accepted" : "declined");
    setAge(value ? "accepted" : "declined");
  };
  const updateProfile = (value) => {
    setProfile(value);
    save("profile", value);
  };
  const remember = (value) => {
    const next = [value, ...history.filter((h) => h.id !== value.id)].slice(
      0,
      20,
    );
    setHistory(next);
    save("history", next);
  };
  const openMenu = (raw, name) => {
    let drinks;
    try {
      drinks = parseMenu(raw);
    } catch (error) {
      setError(error.message);
      return;
    }
    if (!drinks.length) {
      setError("No drinks found yet. Try one drink per line, with its price.");
      return;
    }
    const next = {
      id: crypto.randomUUID(),
      name: name.trim() || "My scanned menu",
      drinks,
      date: new Date().toISOString(),
    };
    remember(next);
    navigate({ tab: "scan", menuId: next.id, edit: null });
    setError("");
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const scan = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose a JPG, PNG, or other image file.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError("That photo is too large. Please choose one under 25 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const raw = await recognizeMenu(file, (p) => setProgress(p));
      setText(raw.slice(0, MAX_MENU_TEXT));
      setMode("text");
      if (raw.length > MAX_MENU_TEXT)
        setError(
          "Photo text was shortened to 20,000 characters. Review it or scan a smaller section before matching.",
        );
      else if (!raw.trim())
        setError(
          "No readable text found. Try a brighter, straight-on photo, or paste the menu.",
        );
      else setToast("Photo read. Review the text, then find your matches.");
    } catch (error) {
      setError(ocrErrorMessage(error, navigator.onLine));
      setMode("text");
    } finally {
      setBusy(false);
    }
  };
  const toggleFavorite = (drink) => {
    const key = (d) => `${d.name.toLowerCase()}|${d.description || ""}`;
    const exists = favorites.some((d) => key(d) === key(drink));
    const clean = {
      id: drink.id,
      name: drink.name,
      description: drink.description,
      price: drink.price,
    };
    const next = exists
      ? favorites.filter((d) => key(d) !== key(drink))
      : [clean, ...favorites];
    setFavorites(next);
    save("favorites", next);
    setToast(exists ? "Removed from favorites" : "Saved to your favorites");
  };
  const isFavorite = (drink) =>
    favorites.some(
      (d) =>
        d.name.toLowerCase() === drink.name.toLowerCase() &&
        (d.description || "") === (drink.description || ""),
    );
  const applyEdit = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const drink = {
      id: edit.id || crypto.randomUUID(),
      name: form.get("name").trim(),
      description: form.get("description").trim(),
      price: form.get("price").trim(),
    };
    if (!meaningfulDrinkName(drink.name)) {
      setToast("Enter a readable drink name, not symbols or OCR fragments.");
      return;
    }
    const next = {
      ...menu,
      drinks: edit.id
        ? menu.drinks.map((d) => (d.id === edit.id ? drink : d))
        : [...menu.drinks, drink],
    };
    remember(next);
    closeEditor();
  };
  const removeDrink = (id) => {
    const next = { ...menu, drinks: menu.drinks.filter((d) => d.id !== id) };
    remember(next);
    closeEditor();
  };
  const ranked = menu ? rankDrinks(menu.drinks, profile) : [];
  const profileSummary = `${Number(profile.sweetness) < 35 ? "Dry" : Number(profile.sweetness) > 65 ? "Sweet" : "Balanced"} · ${profile.strength.toLowerCase()} strength`;
  const profileCard = (
    <aside className="profile-mini panel">
      <div className="section-label">
        <SlidersHorizontal size={15} /> YOUR TASTE, ON TAP
      </div>
      <h3>
        {profile.preferred.length
          ? `${profile.preferred.slice(0, 2).join(" & ")} person?`
          : "Make it your round."}
      </h3>
      <p>
        {profile.preferred.length
          ? "We’ve kept your favorites in mind."
          : "A little about your taste. A much better recommendation."}
      </p>
      <div className="pills">
        <span>{profileSummary}</span>
        {profile.flavors.slice(0, 2).map((f) => (
          <span key={f}>{f}</span>
        ))}
      </div>
      <button className="text-button" onClick={() => changeTab("taste")}>
        {profile.preferred.length
          ? "Edit taste profile"
          : "Set your taste profile"}
        <ArrowUpRight size={16} />
      </button>
    </aside>
  );
  const drinkCard = (drink, index) => (
    <article
      className={`drink-card ${index === 0 && !drink.avoided ? "best" : ""}`}
      key={drink.id}
    >
      <div className="drink-top">
        <div className="drink-title">
          {index === 0 && !drink.avoided && (
            <div className="best-label">
              <CheckCircle2 size={13} /> YOUR BEST MATCH
            </div>
          )}
          <h3>{drink.name}</h3>
          <p className="drink-ingredients">
            {drink.description ||
              "Classic recipe estimated from the drink name"}
          </p>
        </div>
        <button
          className={`icon-button favorite ${isFavorite(drink) ? "selected" : ""}`}
          aria-label={`${isFavorite(drink) ? "Unsave" : "Save"} ${drink.name}`}
          onClick={() => toggleFavorite(drink)}
        >
          <Heart size={20} fill={isFavorite(drink) ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="pills drink-tags">
        <span>
          {drink.traits.sweetness < 35
            ? "Dry"
            : drink.traits.sweetness > 65
              ? "Sweet"
              : "Balanced"}
        </span>
        <span>{drink.traits.spirits.join(" + ") || "Spirit unknown"}</span>
        <span>
          {drink.traits.strength === "None"
            ? "Alcohol-free"
            : `${drink.traits.strength} strength`}
        </span>
        {drink.traits.tags.slice(0, 3).map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <p className={`reason ${drink.avoided ? "avoid-reason" : ""}`}>
        {drink.reason}
      </p>
      <div className="drink-bottom">
        <div className={`match-score ${drink.avoided ? "low" : ""}`}>
          <strong>
            {drink.score}
            <small>%</small>
          </strong>
          <span>{drink.avoided ? "Avoided spirit" : "taste match"}</span>
        </div>
        <div className="drink-actions">
          <span className="price">{drink.price || "Price not listed"}</span>
          {tab === "scan" && (
            <button
              className="icon-button"
              aria-label={`Edit ${drink.name}`}
              onClick={() => openEditor(drink)}
            >
              <Pencil size={16} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
  if (age !== "accepted")
    return (
      <div className="age-page">
        <a className="brand" href="/" aria-label="Nightcap home">
          <span className="brand-icon">
            <Martini size={23} />
          </span>
          nightcap<span className="brand-period">.</span>
        </a>
        <main className="age-card panel">
          <div className="section-label">GOOD TASTE. GOOD COMPANY.</div>
          <GlassArt small />
          <h1>
            {age === "declined"
              ? `A little too early
 for this round.`
              : `Good evenings
 start here.`}
          </h1>
          <p>
            {age === "declined"
              ? "Nightcap is for adults aged 21 and over. You can’t access the menu scanner until you’re 21."
              : "Your next favorite drink is on the menu. Before we find it, are you 21 or older?"}
          </p>
          {age !== "declined" ? (
            <div className="age-actions">
              <button className="primary" onClick={() => accept(true)}>
                Yes, I’m 21 or older <ArrowRight size={18} />
              </button>
              <button className="secondary" onClick={() => accept(false)}>
                No, I’m under 21
              </button>
            </div>
          ) : (
            <p className="age-blocked">
              <LockKeyhole size={18} /> Access restricted to ages 21+
            </p>
          )}
          <div className="privacy-note">
            <ShieldCheck size={15} /> Your answer stays on this device.
          </div>
        </main>
        <p className="age-footer">Find your taste. Enjoy responsibly.</p>
      </div>
    );
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a
            href="#"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              navigate({ tab: "scan", menuId: null, edit: null });
            }}
          >
            <span className="brand-icon">
              <Martini size={22} />
            </span>
            nightcap<span className="brand-period">.</span>
          </a>
          <nav aria-label="Main navigation">
            {[
              ["scan", "Scan menu", ScanLine],
              ["taste", "My taste", SlidersHorizontal],
              ["saved", "Saved", Bookmark],
            ].map(([value, label, Icon]) => (
              <button
                className={tab === value ? "nav-item active" : "nav-item"}
                key={value}
                onClick={() => changeTab(value)}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <span className="header-private">
            <span className="live-dot" /> JUST YOU & YOUR TASTE
          </span>
        </div>
      </header>
      <main className="page">
        {tab === "scan" && !menu && (
          <>
            <section className="hero">
              <div>
                <div className="eyebrow">
                  <span /> A LITTLE LESS GUESSWORK. A BETTER NEXT ROUND.
                </div>
                <h1>
                  Find your kind
                  <br />
                  of <em>good evening.</em>
                </h1>
                <p>
                  Scan the menu. Follow your taste.
                  <br className="mobile-break" /> Meet your next favorite drink.
                </p>
                <div className="hero-foot">
                  <ShieldCheck size={15} /> No account. No uploads. Just your
                  phone.
                </div>
              </div>
              <div className="hero-art">
                <GlassArt />
                <span className="art-caption">GOOD TASTE IS PERSONAL.</span>
              </div>
            </section>
            <div className="scan-layout">
              <section className="scan-panel panel">
                <div className="panel-heading">
                  <span className="number-box">01</span>
                  <div>
                    <h2>What’s on the menu?</h2>
                    <p>Start with a photo, or paste it in.</p>
                  </div>
                  <ScanLine className="heading-icon" size={22} />
                </div>
                <div
                  className="input-tabs"
                  role="group"
                  aria-label="Menu input method"
                >
                  <button
                    className={mode === "photo" ? "active" : ""}
                    onClick={() => setMode("photo")}
                  >
                    <Camera size={16} /> Menu photo
                  </button>
                  <button
                    className={mode === "text" ? "active" : ""}
                    onClick={() => setMode("text")}
                  >
                    <FileText size={16} /> Paste text
                  </button>
                </div>
                {mode === "photo" ? (
                  <div className="capture-area">
                    <div className="scan-corners">
                      <ScanLine size={36} />
                    </div>
                    <h3>A photo is all it takes.</h3>
                    <p>Keep the menu flat, well-lit, and in frame.</p>
                    <button
                      className="primary"
                      disabled={busy}
                      onClick={() => cameraRef.current.click()}
                    >
                      <Camera size={18} /> Take a menu photo
                    </button>
                    <button
                      className="text-button upload-button"
                      disabled={busy}
                      onClick={() => uploadRef.current.click()}
                    >
                      <Upload size={15} /> Upload a photo instead
                    </button>
                    <span className="file-hint">
                      JPG, PNG & other images · up to 25 MB
                    </span>
                  </div>
                ) : (
                  <form
                    className="text-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      openMenu(text, menuName);
                    }}
                  >
                    <label htmlFor="menu-name">
                      Menu name <span>(optional)</span>
                    </label>
                    <input
                      id="menu-name"
                      placeholder="e.g. Friday at The Amber Room"
                      value={menuName}
                      maxLength={80}
                      onChange={(e) => setMenuName(e.target.value)}
                    />
                    <label htmlFor="menu-text">Menu text</label>
                    <textarea
                      id="menu-text"
                      placeholder={
                        "Old Fashioned $16\nBourbon, sugar, bitters\nMargarita $15\nTequila, lime, agave"
                      }
                      value={text}
                      onChange={(e) => {
                        if (e.target.value.length > MAX_MENU_TEXT) {
                          setError(MENU_LENGTH_MESSAGE);
                          return;
                        }
                        setText(e.target.value);
                        setError("");
                      }}
                      required
                      rows={7}
                    />
                    <p className="field-hint">
                      One drink with its price, then ingredients on the next
                      line. Review OCR text here before matching.
                    </p>
                    <button className="primary" disabled={busy || !text.trim()}>
                      Find my matches <ArrowRight size={17} />
                    </button>
                  </form>
                )}
                {busy && (
                  <div className="ocr-progress" role="status">
                    <LoaderCircle size={18} className="spinning" />
                    <span>
                      {progress.status} ·{" "}
                      {Math.round((progress.progress || 0) * 100)}%
                    </span>
                    <progress max="1" value={progress.progress || 0} />
                  </div>
                )}
                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}
                <div className="scan-privacy">
                  <LockKeyhole size={13} /> Photos are read on your device.
                  Never sent to a server.
                </div>
              </section>
              <div className="scan-aside">
                {profileCard}
                <aside className="how-it-works">
                  <div className="section-label">FROM MENU TO “THAT ONE.”</div>
                  {[
                    [
                      "01",
                      "Scan the possibilities",
                      "A photo or a few lines of menu text.",
                    ],
                    [
                      "02",
                      "Make it personal",
                      "Tell us the flavors you come back for.",
                    ],
                    [
                      "03",
                      "Find your next favorite",
                      "Honest matches, with a reason why.",
                    ],
                  ].map(([n, title, desc]) => (
                    <div className="how-step" key={n}>
                      <span>{n}</span>
                      <div>
                        <h4>{title}</h4>
                        <p>{desc}</p>
                      </div>
                    </div>
                  ))}
                </aside>
              </div>
            </div>
            <section className="samples">
              <div className="samples-heading">
                <div>
                  <div className="section-label">NO MENU? NO PROBLEM.</div>
                  <h2>Take a taste of what’s possible.</h2>
                </div>
                <span>
                  Try a sample menu <ArrowRight size={15} />
                </span>
              </div>
              <div className="sample-grid">
                {SAMPLES.map((sample, i) => (
                  <button
                    className="sample-card"
                    key={sample.name}
                    onClick={() => openMenu(sample.text, sample.name)}
                  >
                    <span className={`sample-symbol sample-${i}`}>
                      <Martini size={23} />
                    </span>
                    <div>
                      <span className="sample-type">{sample.type}</span>
                      <h3>{sample.name}</h3>
                      <p>{sample.vibe}</p>
                    </div>
                    <ArrowUpRight size={18} />
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
        {tab === "scan" && menu && (
          <>
            <div className="page-title">
              <div className="eyebrow">THE NEXT ROUND, SORTED.</div>
              <h1>
                Your menu, <em>decoded.</em>
              </h1>
              <p>
                {menu.name} <span className="dot-separator">·</span>{" "}
                {menu.drinks.length} drinks, ranked for your taste
              </p>
            </div>
            <div className="results-layout">
              <aside className="results-aside">
                {profileCard}
                <div className="menu-details panel">
                  <div className="section-label">
                    <FileText size={14} /> YOUR MENU
                  </div>
                  <h3>{menu.name}</h3>
                  <p>
                    Spotted something off? Edit any drink or add one we missed.
                  </p>
                  <button
                    className="secondary"
                    onClick={() =>
                      openEditor({ name: "", description: "", price: "" })
                    }
                  >
                    <Plus size={17} /> Add a drink
                  </button>
                  <button
                    className="text-button"
                    onClick={() => {
                      navigate({ tab: "scan", menuId: null, edit: null });
                      setText("");
                      setMenuName("");
                    }}
                  >
                    <RotateCcw size={15} /> Scan another menu
                  </button>
                </div>
                <p className="estimate-note">
                  A guide, not a guarantee. Flavor and strength are estimates
                  from ingredients and classic recipes. Ask your bartender about
                  variations and allergens. Enjoy responsibly.
                </p>
              </aside>
              <section className="ranked-drinks">
                <div className="results-header">
                  <h2>
                    Your matches <span>{ranked.length}</span>
                  </h2>
                  <span>
                    BEST MATCH FIRST <SlidersHorizontal size={13} />
                  </span>
                </div>
                {ranked.length ? (
                  ranked.map(drinkCard)
                ) : (
                  <div className="empty-state panel">
                    <h3>Your menu is empty.</h3>
                    <button
                      className="secondary"
                      onClick={() =>
                        openEditor({ name: "", description: "", price: "" })
                      }
                    >
                      <Plus size={16} /> Add your first drink
                    </button>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
        {tab === "taste" && (
          <>
            <div className="page-title">
              <div className="eyebrow">A ROUND THAT FEELS LIKE YOU.</div>
              <h1>
                Good taste.
                <br className="mobile-break" /> <em>Your taste.</em>
              </h1>
              <p>A few preferences. Better recommendations. Always editable.</p>
            </div>
            <div className="taste-layout">
              <section className="taste-form panel">
                <div className="profile-section">
                  <div className="profile-section-title">
                    <span className="number-box">01</span>
                    <div>
                      <h2>Find your sweet spot.</h2>
                      <p>How do you like your drinks?</p>
                    </div>
                    <span className="value-label">
                      {profileSummary.split(" · ")[0]}
                    </span>
                  </div>
                  <label className="sr-only" htmlFor="sweetness">
                    Sweetness
                  </label>
                  <input
                    id="sweetness"
                    type="range"
                    min="0"
                    max="100"
                    value={profile.sweetness}
                    onChange={(e) =>
                      updateProfile({
                        ...profile,
                        sweetness: Number(e.target.value),
                      })
                    }
                  />
                  <div className="range-labels">
                    <span>Dry & crisp</span>
                    <span>Nice & balanced</span>
                    <span>Sweet & smooth</span>
                  </div>
                </div>
                <div className="profile-section">
                  <div className="profile-section-title">
                    <span className="number-box">02</span>
                    <div>
                      <h2>Your go-to spirits.</h2>
                      <p>
                        Pick the ones you love. Skip if you’re open to anything.
                      </p>
                    </div>
                  </div>
                  <div className="choice-grid">
                    {SPIRITS.map((s) => (
                      <button
                        key={s}
                        aria-pressed={profile.preferred.includes(s)}
                        className={
                          profile.preferred.includes(s)
                            ? "choice selected"
                            : "choice"
                        }
                        onClick={() =>
                          updateProfile({
                            ...profile,
                            preferred: profile.preferred.includes(s)
                              ? profile.preferred.filter((x) => x !== s)
                              : [...profile.preferred, s],
                            avoid: profile.avoid.filter((x) => x !== s),
                          })
                        }
                      >
                        {profile.preferred.includes(s) && <Check size={14} />}{" "}
                        {s}
                      </button>
                    ))}
                  </div>
                  <h3 className="avoid-title">Anything you’d rather avoid?</h3>
                  <div className="choice-grid avoid">
                    {SPIRITS.map((s) => (
                      <button
                        key={s}
                        aria-pressed={profile.avoid.includes(s)}
                        className={
                          profile.avoid.includes(s)
                            ? "choice selected"
                            : "choice"
                        }
                        onClick={() =>
                          updateProfile({
                            ...profile,
                            avoid: profile.avoid.includes(s)
                              ? profile.avoid.filter((x) => x !== s)
                              : [...profile.avoid, s],
                            preferred: profile.preferred.filter((x) => x !== s),
                          })
                        }
                      >
                        {profile.avoid.includes(s) && <X size={14} />} {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="profile-section">
                  <div className="profile-section-title">
                    <span className="number-box">03</span>
                    <div>
                      <h2>Set the pace.</h2>
                      <p>Your preferred drink strength.</p>
                    </div>
                  </div>
                  <div className="strength-grid">
                    {[
                      ["Light", "Easy & refreshing"],
                      ["Medium", "A happy middle"],
                      ["Strong", "Spirit-forward"],
                    ].map(([s, desc]) => (
                      <button
                        className={
                          profile.strength === s
                            ? "strength selected"
                            : "strength"
                        }
                        aria-pressed={profile.strength === s}
                        key={s}
                        onClick={() =>
                          updateProfile({ ...profile, strength: s })
                        }
                      >
                        <span>{s}</span>
                        <small>{desc}</small>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="profile-section">
                  <div className="profile-section-title">
                    <span className="number-box">04</span>
                    <div>
                      <h2>Follow the flavor.</h2>
                      <p>Optional, but a little detail goes a long way.</p>
                    </div>
                  </div>
                  <div className="choice-grid">
                    {FLAVORS.map((f) => (
                      <button
                        key={f}
                        aria-pressed={profile.flavors.includes(f)}
                        className={
                          profile.flavors.includes(f)
                            ? "choice selected"
                            : "choice"
                        }
                        onClick={() =>
                          updateProfile({
                            ...profile,
                            flavors: profile.flavors.includes(f)
                              ? profile.flavors.filter((x) => x !== f)
                              : [...profile.flavors, f],
                          })
                        }
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="profile-save">
                  <span>
                    <CheckCircle2 size={16} /> Changes saved on this device
                  </span>
                  <button className="primary" onClick={() => changeTab("scan")}>
                    {menu ? "See my matches" : "Let’s find a drink"}{" "}
                    <ArrowRight size={17} />
                  </button>
                </div>
              </section>
              <aside className="taste-aside">
                <GlassArt small />
                <h3>
                  Not a quiz.
                  <br />
                  Just your good taste.
                </h3>
                <p>
                  We match the menu’s ingredients and classic recipes to what
                  you like. No AI guesswork. No account needed.
                </p>
                <div className="privacy-note">
                  <ShieldCheck size={17} /> Your profile stays on this phone.
                </div>
                <button
                  className="text-button muted"
                  onClick={() => {
                    updateProfile(defaultProfile);
                    setToast("Taste profile reset");
                  }}
                >
                  Reset preferences
                </button>
              </aside>
            </div>
          </>
        )}
        {tab === "saved" && (
          <>
            <div className="page-title">
              <div className="eyebrow">THE ONES WORTH REMEMBERING.</div>
              <h1>
                Your little <em>black book.</em>
              </h1>
              <p>Favorite drinks and past menus, right where you left them.</p>
            </div>
            <section className="saved-section">
              <h2>
                <Heart size={20} /> Favorite drinks{" "}
                <span>{favorites.length}</span>
              </h2>
              {favorites.length ? (
                <div className="favorite-grid">
                  {rankDrinks(favorites, profile).map(drinkCard)}
                </div>
              ) : (
                <div className="empty-state panel">
                  <Bookmark size={30} />
                  <h3>Keep a good thing close.</h3>
                  <p>Tap the heart on any drink to save it here.</p>
                  <button
                    className="secondary"
                    onClick={() => changeTab("scan")}
                  >
                    Explore a menu <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </section>
            <section className="saved-section">
              <h2>
                <History size={20} /> Past scans <span>{history.length}</span>
              </h2>
              {history.length ? (
                <div className="history-list">
                  {history.map((h) => (
                    <div className="history-card panel" key={h.id}>
                      <span className="number-box">
                        <FileText size={20} />
                      </span>
                      <button
                        className="history-open"
                        onClick={() => {
                          navigate({ tab: "scan", menuId: h.id, edit: null });
                        }}
                      >
                        <strong>{h.name}</strong>
                        <span>
                          {h.drinks.length} drinks ·{" "}
                          {new Date(h.date).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`Delete scan ${h.name}`}
                        onClick={() => {
                          const next = history.filter((x) => x.id !== h.id);
                          setHistory(next);
                          save("history", next);
                        }}
                      >
                        <Trash2 size={17} />
                      </button>
                      <ChevronRight size={17} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state panel">
                  <p>Your next scan will be saved here automatically.</p>
                </div>
              )}
            </section>
          </>
        )}
        <input
          ref={cameraRef}
          className="sr-only"
          type="file"
          accept="image/*"
          capture="environment"
          onChange={scan}
          aria-label="Take a menu photo"
        />
        <input
          ref={uploadRef}
          className="sr-only"
          type="file"
          accept="image/*"
          onChange={scan}
          aria-label="Upload menu image"
        />
      </main>
      <footer className="site-footer">
        <div>
          <Martini size={17} />
          <span>
            A little less guessing. A little more <em>cheers.</em>
          </span>
        </div>
        <span>21+ · ENJOY RESPONSIBLY</span>
        {install && (
          <button
            className="text-button"
            onClick={async () => {
              await install.prompt();
              setInstall(null);
            }}
          >
            <Download size={15} /> Install Nightcap
          </button>
        )}
      </footer>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {toast}
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <dialog
        ref={dialogRef}
        onCancel={(event) => {
          event.preventDefault();
          closeEditor();
        }}
        aria-labelledby="edit-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeEditor();
        }}
      >
        {edit && (
          <form onSubmit={applyEdit}>
            <div className="dialog-header">
              <h2 id="edit-title">
                {edit.id ? "Edit this drink" : "Add a drink"}
              </h2>
              <button
                type="button"
                className="icon-button"
                aria-label="Close editor"
                onClick={closeEditor}
              >
                <X size={21} />
              </button>
            </div>
            <label htmlFor="drink-name">Drink name</label>
            <input
              id="drink-name"
              name="name"
              required
              autoFocus
              maxLength={120}
              defaultValue={edit.name}
            />
            <label htmlFor="drink-description">
              Ingredients or description
            </label>
            <textarea
              id="drink-description"
              name="description"
              rows={4}
              maxLength={1000}
              defaultValue={edit.description}
            />
            <label htmlFor="drink-price">Price</label>
            <input
              id="drink-price"
              name="price"
              maxLength={30}
              placeholder="$16"
              defaultValue={edit.price}
            />
            <div className="dialog-actions">
              {edit.id && (
                <button
                  type="button"
                  className="text-button danger"
                  onClick={() => removeDrink(edit.id)}
                >
                  <Trash2 size={16} /> Delete drink
                </button>
              )}
              <button className="primary">
                Save drink <Check size={17} />
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
