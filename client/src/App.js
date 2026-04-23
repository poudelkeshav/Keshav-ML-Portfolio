import React, { useEffect, useMemo, useRef, useState } from "react";
import { HashRouter as Router, Routes, Route } from "react-router-dom";
import Admin from "./Admin";
import "./App.css";

const API_BASE = "http://localhost:5000";

const emptySite = {
  hero: {
    name: "",
    role: "",
    tagline: "",
    headline: "",
    location: "",
    email: "",
    phone: "",
    profileImage: "",
    coverImage: ""
  },
  about: {
    summary: ""
  },
  education: [],
  experience: [],
  projects: [],
  services: [],
  featured: [],
  activities: [],
  interests: {
    books: [],
    writers: [],
    music: [],
    movies: [],
    currently: {
      reading: [],
      watching: [],
      listening: []
    }
  },
  contact: {
    email: "",
    phone: "",
    location: "",
    github: "",
    linkedin: "",
    website: ""
  }
};

const buildSafeSite = (site = {}) => ({
  hero: {
    ...emptySite.hero,
    ...(site.hero || {})
  },
  about: {
    ...emptySite.about,
    ...(site.about || {})
  },
  education: Array.isArray(site.education) ? site.education : [],
  experience: Array.isArray(site.experience) ? site.experience : [],
  projects: Array.isArray(site.projects) ? site.projects : [],
  services: Array.isArray(site.services) ? site.services : [],
  featured: Array.isArray(site.featured) ? site.featured : [],
  activities: Array.isArray(site.activities) ? site.activities : [],
  interests: {
    ...emptySite.interests,
    ...(site.interests || {}),
    books: Array.isArray(site?.interests?.books) ? site.interests.books : [],
    writers: Array.isArray(site?.interests?.writers) ? site.interests.writers : [],
    music: Array.isArray(site?.interests?.music) ? site.interests.music : [],
    movies: Array.isArray(site?.interests?.movies) ? site.interests.movies : [],
    currently: {
      ...emptySite.interests.currently,
      ...(site?.interests?.currently || {}),
      reading: Array.isArray(site?.interests?.currently?.reading)
        ? site.interests.currently.reading
        : [],
      watching: Array.isArray(site?.interests?.currently?.watching)
        ? site.interests.currently.watching
        : [],
      listening: Array.isArray(site?.interests?.currently?.listening)
        ? site.interests.currently.listening
        : []
    }
  },
  contact: {
    ...emptySite.contact,
    ...(site.contact || {})
  }
});

function FloatingAssistant() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("chat");
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const [loadingReply, setLoadingReply] = useState(false);
  const chatEndRef = useRef(null);

  const [chatHistory, setChatHistory] = useState([
    {
      role: "assistant",
      text: "Hi, I’m the portfolio assistant. Ask about Keshav, his education, projects, skills, experience, services, featured work, or contact details."
    }
  ]);

  const [contact, setContact] = useState({
    name: "",
    email: "",
    message: ""
  });

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 120);
    window.addEventListener("scroll", onScroll);
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, loadingReply]);

  const quickPrompts = useMemo(
    () => [
      "Tell me about Keshav",
      "What are his skills?",
      "Show me his education",
      "What projects has he done?",
      "What services does he offer?",
      "Show me featured work",
      "How can I contact him?"
    ],
    []
  );

  const ask = async (customText) => {
    const textToSend = customText || message;
    if (!textToSend.trim()) return;

    setChatHistory((prev) => [...prev, { role: "user", text: textToSend }]);
    setMessage("");
    setLoadingReply(true);

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: textToSend })
      });

      if (!res.ok) throw new Error("Chat request failed");

      const result = await res.json();

      setChatHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          text: result.reply || "No reply received."
        }
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      setChatHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Something went wrong. Please try again."
        }
      ]);
    } finally {
      setLoadingReply(false);
    }
  };

  const sendContact = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE}/api/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(contact)
      });

      if (!res.ok) throw new Error("Message request failed");

      const result = await res.json();
      alert(result.message || "Message sent successfully.");
      setContact({ name: "", email: "", message: "" });
    } catch (error) {
      console.error("Message error:", error);
      alert("Failed to send message");
    }
  };

  if (!visible) return null;

  return (
    <>
      <button className="assistant-fab" onClick={() => setOpen((prev) => !prev)}>
        AI
      </button>

      <div className={`assistant-panel ${open ? "open" : ""}`}>
        <div className="assistant-header">
          <div>
            <h3>AI Assistant</h3>
            <p>Know more about me</p>
          </div>
          <button className="assistant-close" onClick={() => setOpen(false)}>
            ×
          </button>
        </div>

        <div className="assistant-tabs">
          <button
            className={tab === "chat" ? "active" : ""}
            onClick={() => setTab("chat")}
            type="button"
          >
            Ask AI
          </button>
          <button
            className={tab === "message" ? "active" : ""}
            onClick={() => setTab("message")}
            type="button"
          >
            Message Me
          </button>
        </div>

        {tab === "chat" ? (
          <>
            <div className="prompt-row">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  className="prompt-chip"
                  onClick={() => ask(prompt)}
                  type="button"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="chat-history">
              {chatHistory.map((item, index) => (
                <div
                  key={index}
                  className={`chat-bubble ${item.role === "user" ? "user" : "assistant"}`}
                >
                  {item.text}
                </div>
              ))}

              {loadingReply && <div className="chat-bubble assistant">Thinking...</div>}
              <div ref={chatEndRef} />
            </div>

            <div className="assistant-input-row">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about me..."
                onKeyDown={(e) => e.key === "Enter" && ask()}
              />
              <button onClick={() => ask()} type="button">
                Send
              </button>
            </div>
          </>
        ) : (
          <form className="assistant-form" onSubmit={sendContact}>
            <input
              type="text"
              placeholder="Your name"
              value={contact.name}
              onChange={(e) => setContact({ ...contact, name: e.target.value })}
            />
            <input
              type="email"
              placeholder="Your email"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
            />
            <textarea
              placeholder="Your message"
              value={contact.message}
              onChange={(e) => setContact({ ...contact, message: e.target.value })}
            />
            <button type="submit">Send Message</button>
          </form>
        )}
      </div>
    </>
  );
}

function ThemeToggle({ theme, onToggle }) {
  return (
    <button className="theme-toggle" onClick={onToggle} type="button" aria-label="Toggle theme">
      <span className="theme-icon">{theme === "dark" ? "☀" : "☾"}</span>
    </button>
  );
}

function TopNav({ theme, onToggleTheme }) {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const y = el.getBoundingClientRect().top + window.pageYOffset - 90;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  const navItems = [
    { id: "home", label: "Home" },
    { id: "journey", label: "Journey" },
    { id: "projects", label: "Projects" },
    { id: "services", label: "Services" },
    { id: "featured", label: "Featured" },
    { id: "activities", label: "Activity" },
    { id: "interests", label: "Current" }
  ];

  return (
    <nav className="top-nav">
      <div className="top-nav-links">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className="nav-pill"
            onClick={() => scrollToSection(item.id)}
          >
            {item.label}
          </button>
        ))}

        <a href="#/contact" className="nav-pill nav-link-pill">
          Contact
        </a>
      </div>

      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
    </nav>
  );
}

function TimelineSwitcher({ education = [], experience = [] }) {
  const [mode, setMode] = useState("education");
  const items = mode === "education" ? education : experience;

  return (
    <section className="section-block" id="journey">
      <div className="section-head journey-head">
        <div>
          <h2>Journey</h2>
          <p className="section-sub">Academic and Professional Background</p>
        </div>

        <div className="toggle-wrap">
          <button
            className={mode === "education" ? "toggle-btn active" : "toggle-btn"}
            onClick={() => setMode("education")}
            type="button"
          >
            Education
          </button>
          <button
            className={mode === "experience" ? "toggle-btn active" : "toggle-btn"}
            onClick={() => setMode("experience")}
            type="button"
          >
            Experience
          </button>
        </div>
      </div>

      <div className="helix-line" />

      <div className="timeline-list">
        {items.length === 0 ? (
          <p className="empty-note">No items added yet.</p>
        ) : (
          items.map((item, index) => {
            const left = index % 2 === 0;

            return (
              <div
                key={`${mode}-${index}`}
                className={`timeline-item ${left ? "left" : "right"} timeline-fade`}
              >
                <div className="timeline-dot" />
                <div className="timeline-card">
                  <span className="timeline-period">{item.period || ""}</span>
                  <h3>{mode === "education" ? item.school : item.company}</h3>
                  <h4>{mode === "education" ? item.level : item.role}</h4>
                  {mode === "education" && item.subject && (
                    <p className="timeline-subject">{item.subject}</p>
                  )}
                  <p>{item.details || ""}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

function ProjectsSection({ projects = [] }) {
  return (
    <section className="section-block" id="projects">
      <div className="section-head">
        <h2>Projects</h2>
      </div>

      <div className="projects-grid">
        {projects.length === 0 ? (
          <p className="empty-note">No projects added yet.</p>
        ) : (
          projects.map((project, index) => (
            <article key={project.title || index} className="project-card">
              <div className="project-top">
                <span className="project-period">{project.period || ""}</span>
                <span className="project-rating">
                  {"★".repeat(Number(project.rating || 0))}
                </span>
              </div>

              <h3>{project.title || "Untitled Project"}</h3>
              <p className="project-stack">{project.stack || ""}</p>
              <p>{project.summary || ""}</p>

              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="project-link"
                >
                  View Link
                </a>
              )}

              {(project.testimonialName || project.testimonialText) && (
                <div className="testimonial-box">
                  <strong>{project.testimonialName || "Feedback"}</strong>
                  <p>{project.testimonialText || ""}</p>
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}

function ServicesSection({ services = [] }) {
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState({
    name: "",
    email: "",
    service: "",
    details: ""
  });

  const submitRequest = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE}/api/service-request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
      });

      if (!res.ok) throw new Error("Service request failed");

      const result = await res.json();
      alert(result.message || "Request sent successfully.");
      setRequest({ name: "", email: "", service: "", details: "" });
      setOpen(false);
    } catch (error) {
      console.error("Service request error:", error);
      alert("Failed to send request");
    }
  };

  return (
    <section className="section-block" id="services">
      <div className="section-head">
        <h2>Services</h2>
      </div>

      <div className="services-grid">
        {services.length === 0 ? (
          <p className="empty-note">No services added yet.</p>
        ) : (
          services.map((service, index) => {
            const serviceTitle =
              typeof service === "string" ? service : service.title || "Service";

            const serviceDescription =
              typeof service === "string"
                ? "Available on request through a direct message."
                : service.description || "Available on request through a direct message.";

            return (
              <div key={serviceTitle || index} className="service-card">
                <h3>{serviceTitle}</h3>
                <p>{serviceDescription}</p>
                <button
                  type="button"
                  onClick={() => {
                    setRequest((prev) => ({
                      ...prev,
                      service: serviceTitle
                    }));
                    setOpen(true);
                  }}
                >
                  Request This Service
                </button>
              </div>
            );
          })
        )}
      </div>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Request Service</h3>
              <button type="button" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>

            <form className="service-form" onSubmit={submitRequest}>
              <input
                type="text"
                placeholder="Your name"
                value={request.name}
                onChange={(e) => setRequest({ ...request, name: e.target.value })}
              />
              <input
                type="email"
                placeholder="Your email"
                value={request.email}
                onChange={(e) => setRequest({ ...request, email: e.target.value })}
              />
              <input
                type="text"
                placeholder="Requested service"
                value={request.service}
                onChange={(e) => setRequest({ ...request, service: e.target.value })}
              />
              <textarea
                placeholder="Tell me what you need"
                value={request.details}
                onChange={(e) => setRequest({ ...request, details: e.target.value })}
              />
              <button type="submit">Send Request</button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

function FeaturedSection({ featured = [] }) {
  return (
    <section className="section-block" id="featured">
      <div className="section-head">
        <h2>Featured</h2>
      </div>

      <div className="featured-grid">
        {featured.length === 0 ? (
          <p className="empty-note">No featured items added yet.</p>
        ) : (
          featured.map((item, index) => (
            <a
              key={index}
              href={item.link || "#"}
              target="_blank"
              rel="noreferrer"
              className="featured-card"
            >
              <div className="featured-image-wrap">
                {item.image ? (
                  <img
                    src={`${API_BASE}/uploads/${item.image}`}
                    alt={item.title || "featured"}
                    className="featured-image"
                  />
                ) : (
                  <div className="featured-image placeholder">Featured</div>
                )}
              </div>

              <div className="featured-content">
                <span className="featured-subtitle">{item.subtitle || ""}</span>
                <h3>{item.title || "Untitled Feature"}</h3>
                <p>{item.description || ""}</p>
              </div>
            </a>
          ))
        )}
      </div>
    </section>
  );
}

function ActivitiesSection({ activities = [] }) {
  return (
    <section className="section-block" id="activities">
      <div className="section-head">
        <h2>Recent Activity</h2>
      </div>

      <div className="activities-grid">
        {activities.length === 0 ? (
          <p className="empty-note">No activities added yet.</p>
        ) : (
          activities.map((item, index) => (
            <article key={item.id || index} className="activity-card">
              {item.image ? (
                <img
                  src={`${API_BASE}/uploads/${item.image}`}
                  alt={item.title || "activity"}
                  className="activity-image"
                />
              ) : null}

              <div className="activity-content">
                <h3>{item.title || "Activity"}</h3>
                <p>{item.text || ""}</p>

                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="activity-link"
                  >
                    View more
                  </a>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

function InterestsSection({ interests = {} }) {
  const reading =
    Array.isArray(interests?.currently?.reading) && interests.currently.reading.length > 0
      ? interests.currently.reading.join(", ")
      : "No data yet";

  const watching =
    Array.isArray(interests?.currently?.watching) && interests.currently.watching.length > 0
      ? interests.currently.watching.join(", ")
      : "No data yet";

  const listening =
    Array.isArray(interests?.currently?.listening) && interests.currently.listening.length > 0
      ? interests.currently.listening.join(", ")
      : "No data yet";

  const items = [
    { label: "Currently Reading", value: reading },
    { label: "Currently Watching", value: watching },
    { label: "Currently Listening", value: listening }
  ];

  return (
    <section className="section-block vibes-block" id="interests">
      <div className="section-head">
        <h2>Current Vibes</h2>
      </div>

      <div className="vibes-list">
        {items.map((item) => (
          <div key={item.label} className="vibe-row">
            <div className="vibe-marker" />
            <div className="vibe-content">
              <h3>{item.label}</h3>
              <p>{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ContactPage({ contact = {}, theme, onToggleTheme }) {
  return (
    <div className={`page-shell theme-${theme}`}>
      <TopNav theme={theme} onToggleTheme={onToggleTheme} />

      <div className="section-block contact-page-block">
        <div className="section-head">
          <h2>Contact</h2>
        </div>

        <div className="contact-grid">
          <div className="contact-card">
            <h3>Email</h3>
            <p>{contact.email || "Not added yet"}</p>
          </div>
          <div className="contact-card">
            <h3>Phone</h3>
            <p>{contact.phone || "Not added yet"}</p>
          </div>
          <div className="contact-card">
            <h3>Location</h3>
            <p>{contact.location || "Not added yet"}</p>
          </div>
          <div className="contact-card">
            <h3>GitHub</h3>
            {contact.github ? (
              <a href={contact.github} target="_blank" rel="noreferrer">
                {contact.github}
              </a>
            ) : (
              <p>Not added yet</p>
            )}
          </div>
          <div className="contact-card">
            <h3>LinkedIn</h3>
            {contact.linkedin ? (
              <a href={contact.linkedin} target="_blank" rel="noreferrer">
                {contact.linkedin}
              </a>
            ) : (
              <p>Not added yet</p>
            )}
          </div>
          <div className="contact-card">
            <h3>Website</h3>
            {contact.website ? (
              <a href={contact.website} target="_blank" rel="noreferrer">
                {contact.website}
              </a>
            ) : (
              <p>Not added yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function HomePage({ siteData, theme, onToggleTheme }) {
  const {
    hero = {},
    about = {},
    education = [],
    experience = [],
    projects = [],
    interests = {},
    services = [],
    featured = [],
    activities = []
  } = siteData || {};

  return (
    <div className={`page-shell theme-${theme}`}>
      <header className="hero-card" id="home">
        {hero.coverImage ? (
          <img
            src={`${API_BASE}/uploads/${hero.coverImage}`}
            alt="cover"
            className="hero-cover"
          />
        ) : (
          <div className="hero-cover placeholder" />
        )}

        <div className="hero-overlay" />

        <div className="hero-body">
          <div className="hero-avatar-wrap">
            {hero.profileImage ? (
              <img
                src={`${API_BASE}/uploads/${hero.profileImage}`}
                alt="profile"
                className="hero-avatar"
              />
            ) : (
              <div className="hero-avatar placeholder">KP</div>
            )}
          </div>

          <div className="hero-text">
            <p className="hero-mini">Exploring data to uncover insights</p>
            <h1>{hero.name || "Keshav Poudel"}</h1>
            <h2>{hero.role || "Data Scientist"}</h2>

            {hero.headline && <p className="hero-headline">{hero.headline}</p>}

            <p className="hero-tagline">
              {hero.tagline || "Building practical data-driven solutions."}
            </p>

            <div className="hero-meta">
              <span>{hero.email || "Email not added"}</span>
              <span>{hero.location || "Location not added"}</span>
            </div>

            <div className="hero-actions">
              <a
                href={`${API_BASE}/api/download-cv`}
                target="_blank"
                rel="noreferrer"
                className="cv-download-btn"
              >
                Download CV
              </a>
            </div>
          </div>
        </div>
      </header>

      <TopNav theme={theme} onToggleTheme={onToggleTheme} />

      <section className="section-block about-block">
        <div className="section-head">
          <h2>About</h2>
        </div>
        <p className="about-text" style={{ whiteSpace: "pre-line" }}>
          {about.summary || "About section coming soon."}
        </p>
      </section>

      <section className="section-block skills-block">
        <div className="section-head">
          <h2>Core Skills</h2>
        </div>

        <div className="skills-row">
          {[
            "Python",
            "R",
            "SQL",
            "SQLite",
            "Machine Learning",
            "Data Analysis",
            "Pandas",
            "NumPy",
            "Matplotlib",
            "scikit-learn",
            "Excel",
            "React",
            "Vue",
            "Jupyter"
          ].map((skill) => (
            <span key={skill} className="skill-pill">
              {skill}
            </span>
          ))}
        </div>
      </section>

      <TimelineSwitcher education={education} experience={experience} />
      <ProjectsSection projects={projects} />
      <ServicesSection services={services} />
      <FeaturedSection featured={featured} />
      <ActivitiesSection activities={activities} />
      <InterestsSection interests={interests} />

      <footer className="footer-bar">
       <p>© 2026 Keshav Poudel • From data to decisions</p>
      </footer>
    </div>
  );
}

function App() {
  const [siteData, setSiteData] = useState(emptySite);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem("portfolio-theme") || "dark");

  useEffect(() => {
    document.body.classList.remove("light-mode", "dark-mode");
    document.body.classList.add(theme === "light" ? "light-mode" : "dark-mode");
    localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  useEffect(() => {
    fetch(`${API_BASE}/api/site-data`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch site data");
        return res.json();
      })
      .then((data) => {
        setSiteData(buildSafeSite(data));
        setLoading(false);
      })
      .catch((error) => {
        console.error("App fetch error:", error);
        setSiteData(emptySite);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="page-shell">Loading...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              siteData={siteData}
              theme={theme}
              onToggleTheme={() =>
                setTheme((prev) => (prev === "dark" ? "light" : "dark"))
              }
            />
          }
        />
        <Route
          path="/contact"
          element={
            <ContactPage
              contact={siteData.contact || {}}
              theme={theme}
              onToggleTheme={() =>
                setTheme((prev) => (prev === "dark" ? "light" : "dark"))
              }
            />
          }
        />
        <Route path="/admin" element={<Admin />} />
      </Routes>

      <FloatingAssistant />
    </Router>
  );
}

export default App;