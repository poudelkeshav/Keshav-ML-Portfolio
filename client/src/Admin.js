import React, { useEffect, useState } from "react";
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

const parseCommaList = (value = "") =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const parseLines = (value = "", keys = []) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      const obj = {};
      keys.forEach((key, index) => {
        obj[key] = parts[index] || "";
      });
      return obj;
    });

const stringifyLines = (items = [], keys = []) =>
  items.map((item) => keys.map((key) => item?.[key] || "").join(" | ")).join("\n");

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

function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  const [loginForm, setLoginForm] = useState({
    username: "",
    password: ""
  });

  const [siteData, setSiteData] = useState(emptySite);
  const [educationText, setEducationText] = useState("");
  const [experienceText, setExperienceText] = useState("");
  const [projectsText, setProjectsText] = useState("");
  const [featuredText, setFeaturedText] = useState("");
  const [activitiesText, setActivitiesText] = useState("");
  const [messages, setMessages] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);

  const [assets, setAssets] = useState({
    profileImage: null,
    coverImage: null
  });

  const updateSection = (section, field, value) => {
    setSiteData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const updateInterestList = (field, value) => {
    setSiteData((prev) => ({
      ...prev,
      interests: {
        ...prev.interests,
        [field]: parseCommaList(value)
      }
    }));
  };

  const updateCurrentList = (field, value) => {
    setSiteData((prev) => ({
      ...prev,
      interests: {
        ...prev.interests,
        currently: {
          ...prev.interests.currently,
          [field]: parseCommaList(value)
        }
      }
    }));
  };

  const updateServices = (value) => {
    const services = parseCommaList(value).map((title) => ({
      title,
      description: "Add description from backend or edit manually in server data."
    }));

    setSiteData((prev) => ({
      ...prev,
      services
    }));
  };

  const loadDashboard = async () => {
    setLoadingDashboard(true);

    try {
      const [siteRes, msgRes, reqRes] = await Promise.all([
        fetch(`${API_BASE}/api/site-data`),
        fetch(`${API_BASE}/api/messages`),
        fetch(`${API_BASE}/api/service-requests`)
      ]);

      if (!siteRes.ok || !msgRes.ok || !reqRes.ok) {
        throw new Error("Failed to load dashboard data");
      }

      const [site, msg, req] = await Promise.all([
        siteRes.json(),
        msgRes.json(),
        reqRes.json()
      ]);

      const safeSite = buildSafeSite(site);

      setSiteData(safeSite);

      setEducationText(
        stringifyLines(safeSite.education, [
          "school",
          "period",
          "level",
          "subject",
          "details"
        ])
      );

      setExperienceText(
        stringifyLines(safeSite.experience, [
          "company",
          "role",
          "period",
          "details"
        ])
      );

      setProjectsText(
        stringifyLines(safeSite.projects, [
          "title",
          "period",
          "stack",
          "summary",
          "github",
          "testimonialName",
          "testimonialText",
          "rating"
        ])
      );

      setFeaturedText(
        stringifyLines(safeSite.featured, [
          "title",
          "subtitle",
          "description",
          "image",
          "link"
        ])
      );

      setActivitiesText(
        stringifyLines(safeSite.activities, [
          "title",
          "text",
          "image",
          "link",
          "type"
        ])
      );

      setMessages(Array.isArray(msg) ? msg : []);
      setServiceRequests(Array.isArray(req) ? req : []);
    } catch (error) {
      console.error("Dashboard load error:", error);
      alert("Failed to load admin data.");
    } finally {
      setLoadingDashboard(false);
    }
  };

  useEffect(() => {
    if (loggedIn) {
      loadDashboard();
    }
  }, [loggedIn]);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE}/api/admin-login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: loginForm.username.trim(),
          password: loginForm.password
        })
      });

      const result = await res.json();
      console.log("Login response:", result);

      if (!res.ok) {
        throw new Error(result.message || "Login request failed");
      }

      if (result.success) {
        setLoggedIn(true);
      } else {
        alert(result.message || "Invalid username or password.");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert(error.message || "Login failed");
    }
  };

  const saveAssets = async () => {
    try {
      const formData = new FormData();
      formData.append("name", siteData.hero.name || "");
      formData.append("role", siteData.hero.role || "");
      formData.append("tagline", siteData.hero.tagline || "");
      formData.append("headline", siteData.hero.headline || "");
      formData.append("location", siteData.hero.location || "");
      formData.append("email", siteData.hero.email || "");
      formData.append("phone", siteData.hero.phone || "");
      formData.append("summary", siteData.about.summary || "");

      if (assets.profileImage) {
        formData.append("profileImage", assets.profileImage);
      }

      if (assets.coverImage) {
        formData.append("coverImage", assets.coverImage);
      }

      const res = await fetch(`${API_BASE}/api/upload-assets`, {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        throw new Error("Asset upload failed");
      }

      const result = await res.json();
      alert(result.message || "Assets saved");
      loadDashboard();
    } catch (error) {
      console.error("Save assets error:", error);
      alert("Failed to save hero and images");
    }
  };

  const saveSiteData = async () => {
    try {
      const payload = {
        ...siteData,
        education: parseLines(educationText, [
          "school",
          "period",
          "level",
          "subject",
          "details"
        ]),
        experience: parseLines(experienceText, [
          "company",
          "role",
          "period",
          "details"
        ]),
        projects: parseLines(projectsText, [
          "title",
          "period",
          "stack",
          "summary",
          "github",
          "testimonialName",
          "testimonialText",
          "rating"
        ]).map((project) => ({
          ...project,
          rating: Number(project.rating || 0)
        })),
        featured: parseLines(featuredText, [
          "title",
          "subtitle",
          "description",
          "image",
          "link"
        ]),
        activities: parseLines(activitiesText, [
          "title",
          "text",
          "image",
          "link",
          "type"
        ]).map((item, index) => ({
          id: index + 1,
          ...item
        }))
      };

      const res = await fetch(`${API_BASE}/api/site-data`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Save request failed");
      }

      const result = await res.json();
      alert(result.message || "Structured content saved");
      loadDashboard();
    } catch (error) {
      console.error("Save site data error:", error);
      alert("Failed to save structured content");
    }
  };

  const uploadCv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append("cv", file);

      const res = await fetch(`${API_BASE}/api/upload-cv`, {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        throw new Error("CV upload failed");
      }

      const result = await res.json();
      alert(result.message || "CV uploaded");
      loadDashboard();
    } catch (error) {
      console.error("CV upload error:", error);
      alert("Failed to upload CV");
    }
  };

  const servicesValue = (siteData.services || [])
    .map((service) => (typeof service === "string" ? service : service.title || ""))
    .filter(Boolean)
    .join(", ");

  if (!loggedIn) {
    return (
      <div className="admin-page">
        <div className="admin-wrap">
          <div className="admin-card">
            <h1>Admin Login</h1>

            <form className="assistant-form" onSubmit={handleLogin}>
              <input
                type="text"
                placeholder="Username"
                value={loginForm.username}
                onChange={(e) =>
                  setLoginForm((prev) => ({
                    ...prev,
                    username: e.target.value
                  }))
                }
              />

              <input
                type="password"
                placeholder="Password"
                value={loginForm.password}
                onChange={(e) =>
                  setLoginForm((prev) => ({
                    ...prev,
                    password: e.target.value
                  }))
                }
              />

              <button className="admin-button primary" type="submit">
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-wrap">
        <h1>Admin Dashboard</h1>

        {loadingDashboard && <p>Loading dashboard...</p>}

        <section className="admin-card">
          <h2>Hero and Images</h2>

          <div className="admin-grid">
            <input
              value={siteData.hero.name}
              onChange={(e) => updateSection("hero", "name", e.target.value)}
              placeholder="Name"
            />
            <input
              value={siteData.hero.role}
              onChange={(e) => updateSection("hero", "role", e.target.value)}
              placeholder="Role"
            />
            <input
              value={siteData.hero.headline || ""}
              onChange={(e) => updateSection("hero", "headline", e.target.value)}
              placeholder="Headline below profile"
            />
            <input
              value={siteData.hero.tagline}
              onChange={(e) => updateSection("hero", "tagline", e.target.value)}
              placeholder="Tagline"
            />
            <input
              value={siteData.hero.location}
              onChange={(e) => updateSection("hero", "location", e.target.value)}
              placeholder="Location"
            />
            <input
              value={siteData.hero.email}
              onChange={(e) => updateSection("hero", "email", e.target.value)}
              placeholder="Email"
            />
            <input
              value={siteData.hero.phone}
              onChange={(e) => updateSection("hero", "phone", e.target.value)}
              placeholder="Phone"
            />
          </div>

          <textarea
            className="admin-textarea"
            value={siteData.about.summary}
            onChange={(e) => updateSection("about", "summary", e.target.value)}
            placeholder="About summary"
          />

          <div className="admin-file-row">
            <label>
              Profile image
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setAssets((prev) => ({
                    ...prev,
                    profileImage: e.target.files?.[0] || null
                  }))
                }
              />
            </label>

            <label>
              Cover image
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setAssets((prev) => ({
                    ...prev,
                    coverImage: e.target.files?.[0] || null
                  }))
                }
              />
            </label>

            <label>
              Upload CV (.docx)
              <input type="file" accept=".docx" onChange={uploadCv} />
            </label>
          </div>

          <button onClick={saveAssets} className="admin-button" type="button">
            Save Hero and Images
          </button>
        </section>

        <section className="admin-card">
          <h2>Education Timeline</h2>
          <p className="admin-help">
            Each line: school | period | level | subject | details
          </p>
          <textarea
            className="admin-textarea tall"
            value={educationText}
            onChange={(e) => setEducationText(e.target.value)}
          />
        </section>

        <section className="admin-card">
          <h2>Work Experience Timeline</h2>
          <p className="admin-help">
            Each line: company | role | period | details
          </p>
          <textarea
            className="admin-textarea tall"
            value={experienceText}
            onChange={(e) => setExperienceText(e.target.value)}
          />
        </section>

        <section className="admin-card">
          <h2>Projects</h2>
          <p className="admin-help">
            Each line: title | period | stack | summary | github | testimonialName |
            testimonialText | rating
          </p>
          <textarea
            className="admin-textarea tall"
            value={projectsText}
            onChange={(e) => setProjectsText(e.target.value)}
          />
        </section>

        <section className="admin-card">
          <h2>Services</h2>
          <p className="admin-help">
            Comma separated services. Titles only in admin quick edit.
          </p>
          <textarea
            className="admin-textarea"
            value={servicesValue}
            onChange={(e) => updateServices(e.target.value)}
            placeholder="Data Analysis, Machine Learning, Dashboard Support"
          />
        </section>

        <section className="admin-card">
          <h2>Featured</h2>
          <p className="admin-help">
            Each line: title | subtitle | description | image | link
          </p>
          <textarea
            className="admin-textarea tall"
            value={featuredText}
            onChange={(e) => setFeaturedText(e.target.value)}
          />
        </section>

        <section className="admin-card">
          <h2>Activities</h2>
          <p className="admin-help">
            Each line: title | text | image | link | type
          </p>
          <textarea
            className="admin-textarea tall"
            value={activitiesText}
            onChange={(e) => setActivitiesText(e.target.value)}
          />
        </section>

        <section className="admin-card">
          <h2>Interests and Current Activity</h2>

          <div className="admin-grid">
            <textarea
              className="admin-textarea"
              value={(siteData.interests.books || []).join(", ")}
              onChange={(e) => updateInterestList("books", e.target.value)}
              placeholder="Books"
            />

            <textarea
              className="admin-textarea"
              value={(siteData.interests.writers || []).join(", ")}
              onChange={(e) => updateInterestList("writers", e.target.value)}
              placeholder="Writers"
            />

            <textarea
              className="admin-textarea"
              value={(siteData.interests.music || []).join(", ")}
              onChange={(e) => updateInterestList("music", e.target.value)}
              placeholder="Music"
            />

            <textarea
              className="admin-textarea"
              value={(siteData.interests.movies || []).join(", ")}
              onChange={(e) => updateInterestList("movies", e.target.value)}
              placeholder="Movies"
            />

            <textarea
              className="admin-textarea"
              value={(siteData.interests.currently.reading || []).join(", ")}
              onChange={(e) => updateCurrentList("reading", e.target.value)}
              placeholder="Currently reading"
            />

            <textarea
              className="admin-textarea"
              value={(siteData.interests.currently.watching || []).join(", ")}
              onChange={(e) => updateCurrentList("watching", e.target.value)}
              placeholder="Currently watching"
            />

            <textarea
              className="admin-textarea"
              value={(siteData.interests.currently.listening || []).join(", ")}
              onChange={(e) => updateCurrentList("listening", e.target.value)}
              placeholder="Currently listening"
            />
          </div>
        </section>

        <section className="admin-card">
          <h2>Contact</h2>

          <div className="admin-grid">
            <input
              value={siteData.contact.email}
              onChange={(e) => updateSection("contact", "email", e.target.value)}
              placeholder="Contact email"
            />
            <input
              value={siteData.contact.phone}
              onChange={(e) => updateSection("contact", "phone", e.target.value)}
              placeholder="Contact phone"
            />
            <input
              value={siteData.contact.location}
              onChange={(e) => updateSection("contact", "location", e.target.value)}
              placeholder="Location"
            />
            <input
              value={siteData.contact.github}
              onChange={(e) => updateSection("contact", "github", e.target.value)}
              placeholder="GitHub URL"
            />
            <input
              value={siteData.contact.linkedin}
              onChange={(e) => updateSection("contact", "linkedin", e.target.value)}
              placeholder="LinkedIn URL"
            />
            <input
              value={siteData.contact.website || ""}
              onChange={(e) => updateSection("contact", "website", e.target.value)}
              placeholder="Website URL"
            />
          </div>
        </section>

        <section className="admin-card">
          <h2>Received Messages</h2>

          <div className="inbox-list">
            {messages.length === 0 ? (
              <p>No messages yet.</p>
            ) : (
              messages.map((item, index) => (
                <div className="inbox-card" key={item.id || `msg-${index}`}>
                  <strong>{item.name || "Unknown sender"}</strong>
                  <p>{item.email || "No email"}</p>
                  <p>{item.message || "No message"}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="admin-card">
          <h2>Service Requests</h2>

          <div className="inbox-list">
            {serviceRequests.length === 0 ? (
              <p>No service requests yet.</p>
            ) : (
              serviceRequests.map((item, index) => (
                <div className="inbox-card" key={item.id || `req-${index}`}>
                  <strong>{item.name || "Unknown sender"}</strong>
                  <p>{item.email || "No email"}</p>
                  <p>
                    <strong>Service:</strong> {item.service || "Not specified"}
                  </p>
                  <p>{item.details || "No details provided"}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <button
          onClick={saveSiteData}
          className="admin-button primary"
          type="button"
        >
          Save Structured Content
        </button>
      </div>
    </div>
  );
}

export default Admin;