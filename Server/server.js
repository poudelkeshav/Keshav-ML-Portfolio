const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const mammoth = require("mammoth");

const app = express();
const PORT = 5000;
const uploadsDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`;
    cb(null, safeName);
  }
});

const imageUpload = multer({
  storage,
  limits: {
    fileSize: 8 * 1024 * 1024
  }
});

const cvUpload = multer({
  storage,
  limits: {
    fileSize: 8 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".docx") {
      return cb(new Error("Only DOCX files are supported right now."));
    }
    cb(null, true);
  }
});

let parsedCVText = "";
let uploadedCV = {
  filename: "",
  originalname: "",
  filepath: "",
  uploadedAt: null
};

let messages = [];
let serviceRequests = [];

let siteData = {
  hero: {
    name: "Keshav Poudel",
    role: "Data Scientist",
    tagline: "Exploring data to uncover insights and build practical intelligent solutions.",
    headline:
      "🎓 MSc Data Science Student at UEL | Aspiring Data Scientist | Open to Internship Opportunities in the UK",
    location: "London, England, United Kingdom",
    email: "keshabpoudel322@gmail.com",
    phone: "+44 XXXXXXXX",
    profileImage: "",
    coverImage: ""
  },
  about: {
    summary:
      "I am a data science student at the University of East London with a strong interest in machine learning, analytics, and practical AI. I enjoy working with data, finding meaningful patterns, and turning complex information into clear insights that support better decisions.\n\nI completed my BSc in Computer Science and Information Technology at Tribhuvan University through Godawari College. In my final year project, I worked as a team lead and helped build a responsive school management system using React and Vue, with features such as Google Maps integration, media uploads, events, and messaging.\n\nMy technical toolkit includes Python, R, SQL, SQLite, Pandas, NumPy, Matplotlib, scikit-learn, Excel, React, Vue, and Jupyter. I am currently focused on building stronger real-world experience through internships, applied projects, and hands-on learning in data science.\n\nI am especially interested in internship opportunities, project collaboration, and early-career roles where I can contribute, learn, and grow in data-driven and AI-focused work."
  },
  education: [
    {
      school: "University of East London",
      period: "2025 - 2027",
      level: "MSc Data Science",
      subject: "Data Science",
      details:
        "Focused on machine learning, predictive analytics, quantitative methods, and spatial data analysis."
    },
    {
      school: "Godawari College, Tribhuvan University",
      period: "2019 - 2024",
      level: "BSc CSIT",
      subject: "Computer Science and Information Technology",
      details:
        "Built a strong foundation in programming, software development, databases, and computing."
    }
  ],
  experience: [
    {
      company: "Academic and Portfolio Projects",
      period: "Recent",
      role: "Data Science and Analytics Work",
      details:
        "Worked on machine learning, analytics, research-based coursework, and portfolio projects using Python, R, SQL, and spatial data."
    }
  ],
  projects: [
    {
      title: "COVID-19 Mortality Analysis",
      period: "Academic Project",
      rating: 5,
      stack: "R, Statistics, Spatial Analysis",
      summary:
        "Analysed spatial variation in COVID-19 mortality across English local authorities using statistical and spatial techniques.",
      github: "",
      testimonialName: "Project Highlight",
      testimonialText:
        "Focused on education, deprivation, and age-related patterns in mortality."
    },
    {
      title: "Customer Value Classification",
      period: "Machine Learning Coursework",
      rating: 5,
      stack: "R, Machine Learning",
      summary:
        "Built classification models using retail data to identify customer value groups and compare algorithm performance.",
      github: "",
      testimonialName: "Project Highlight",
      testimonialText:
        "Compared multiple models and evaluated predictive performance carefully."
    },
    {
      title: "Smart School Management Website",
      period: "Final Year Project",
      rating: 4,
      stack: "React, Vue, UI Development",
      summary:
        "Contributed to frontend design and implementation for a school platform with uploads, events, and user-focused interface features.",
      github: "",
      testimonialName: "Project Highlight",
      testimonialText:
        "Focused on clean design, usability, and real-world platform structure."
    }
  ],
  services: [
    {
      title: "Data Analysis",
      description:
        "Exploring datasets, identifying patterns, and producing useful insights to support better decisions."
    },
    {
      title: "Machine Learning",
      description:
        "Building practical predictive models for classification, forecasting, and data-driven problem solving."
    },
    {
      title: "Dashboard Support",
      description:
        "Presenting data clearly through dashboards, summaries, and simple visual reporting."
    },
    {
      title: "Spatial Data Analysis",
      description:
        "Analysing geographic and location-based data to understand spatial patterns, relationships, and trends."
    },
    {
      title: "Predictive Analytics",
      description:
        "Applying statistical and machine learning methods to estimate future outcomes and compare model performance."
    },
    {
      title: "Data Cleaning and Preparation",
      description:
        "Cleaning, transforming, and organising raw data so it is ready for reliable analysis and modelling."
    }
  ],
  featured: [
    {
      title: "poudelkeshav - GitHub Portfolio",
      subtitle: "GitHub",
      description:
        "Showcasing my data science projects, coding work, and machine learning portfolio.",
      image: "",
      link: "https://github.com/poudelkeshav"
    }
  ],
  activities: [
    {
      id: 1,
      type: "link",
      title: "Quantitative Data Analysis Portfolio",
      text: "I’m happy to share this Quantitative Data Analysis university assignment project.",
      image: "",
      link: "https://github.com/poudelkeshav"
    },
    {
      id: 2,
      type: "link",
      title: "AI and Mental Wealth Project",
      text: "I’m happy to share this AI, Mental Wealth, and UK public policy project.",
      image: "",
      link: "https://github.com/poudelkeshav"
    }
  ],
  interests: {
    books: [],
    writers: [],
    music: [],
    movies: [],
    currently: {
      reading: ["AI and Data Science articles"],
      watching: ["Tech and learning content"],
      listening: ["Lo-fi and coding playlists"]
    }
  },
  contact: {
    email: "keshabpoudel322@gmail.com",
    phone: "+44 XXXXXXXX",
    location: "London, England, United Kingdom",
    github: "https://github.com/poudelkeshav",
    linkedin: "Add your LinkedIn URL"
  }
};

function normalizeText(text) {
  return String(text || "")
    .replace(/\r/g, "\n")
    .replace(/\t/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shortReply(text) {
  const clean = normalizeText(text);
  if (!clean) return "Sorry, I could not find that.";
  return clean.length > 220 ? `${clean.slice(0, 217)}...` : clean;
}

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2);
}

function buildKnowledgeBase() {
  const items = [];

  items.push(siteData.hero.name);
  items.push(siteData.hero.role);
  items.push(siteData.hero.tagline);
  items.push(siteData.hero.headline);
  items.push(siteData.hero.location);
  items.push(siteData.hero.email);
  items.push(siteData.about.summary);

  siteData.education.forEach((item) => {
    items.push(`${item.school} ${item.period} ${item.level} ${item.subject} ${item.details}`);
  });

  siteData.experience.forEach((item) => {
    items.push(`${item.company} ${item.period} ${item.role} ${item.details}`);
  });

  siteData.projects.forEach((item) => {
    items.push(
      `${item.title} ${item.period} ${item.stack} ${item.summary} ${item.testimonialText || ""}`
    );
  });

  siteData.services.forEach((item) => {
    if (typeof item === "string") {
      items.push(item);
    } else {
      items.push(`${item.title} ${item.description}`);
    }
  });

  siteData.featured.forEach((item) => {
    items.push(`${item.title} ${item.subtitle} ${item.description} ${item.link}`);
  });

  siteData.activities.forEach((item) => {
    items.push(`${item.title} ${item.text} ${item.link}`);
  });

  items.push(siteData.contact.email);
  items.push(siteData.contact.phone);
  items.push(siteData.contact.location);
  items.push(siteData.contact.github);
  items.push(siteData.contact.linkedin);

  if (parsedCVText) {
    parsedCVText
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => items.push(line));
  }

  return items;
}

function getRelevantAnswer(question, sources) {
  const qWords = tokenize(question);
  if (!qWords.length) return null;

  let bestText = null;
  let bestScore = 0;

  for (const text of sources) {
    const clean = String(text || "").trim();
    if (!clean) continue;

    const lower = clean.toLowerCase();
    let score = 0;

    for (const word of qWords) {
      if (lower.includes(word)) score++;
    }

    if (score > bestScore) {
      bestScore = score;
      bestText = clean;
    }
  }

  return bestScore > 0 ? bestText : null;
}

function getFallbackReply(message) {
  const q = String(message || "").toLowerCase();

  if (q.includes("project")) {
    return "He has worked on data science, machine learning, analytics, and software portfolio projects.";
  }

  if (q.includes("skill")) {
    return "His main skills include Python, R, SQL, SQLite, machine learning, analytics, React, and spatial analysis.";
  }

  if (q.includes("education") || q.includes("university") || q.includes("study")) {
    return "He is studying MSc Data Science at the University of East London.";
  }

  if (q.includes("contact") || q.includes("email")) {
    return `You can contact him at ${siteData.contact.email}.`;
  }

  if (q.includes("service")) {
    return "He offers data analysis, machine learning, dashboard support, predictive analytics, spatial analysis, and data preparation support.";
  }

  if (q.includes("featured")) {
    return "You can explore his featured work through his GitHub portfolio and project links.";
  }

  if (q.includes("activity")) {
    return "Recent activity includes academic project sharing and portfolio updates.";
  }

  return "Ask about his CV, education, projects, skills, services, featured work, or contact details.";
}

function extractQuickCVFacts(text) {
  if (!text) {
    return {
      email: "",
      phone: "",
      github: "",
      linkedin: ""
    };
  }

  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi);
  const phoneMatch = text.match(/(\+?\d[\d\s\-()]{7,}\d)/g);
  const githubMatch = text.match(/https?:\/\/(www\.)?github\.com\/[^\s]+/gi);
  const linkedinMatch = text.match(/https?:\/\/(www\.)?linkedin\.com\/[^\s]+/gi);

  return {
    email: emailMatch ? emailMatch[0] : "",
    phone: phoneMatch ? phoneMatch[0] : "",
    github: githubMatch ? githubMatch[0] : "",
    linkedin: linkedinMatch ? linkedinMatch[0] : ""
  };
}

app.post("/api/admin-login", (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (username === "admin" && password === "admin123") {
      return res.json({
        success: true,
        message: "Login successful."
      });
    }

    return res.json({
      success: false,
      message: "Invalid username or password."
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({
      success: false,
      message: "Login failed."
    });
  }
});

app.get("/api/site-data", (req, res) => {
  res.json(siteData);
});

app.post("/api/site-data", (req, res) => {
  try {
    const incoming = req.body || {};

    siteData = {
      ...siteData,
      ...incoming,
      hero: {
        ...siteData.hero,
        ...(incoming.hero || {})
      },
      about: {
        ...siteData.about,
        ...(incoming.about || {})
      },
      education: Array.isArray(incoming.education) ? incoming.education : siteData.education,
      experience: Array.isArray(incoming.experience) ? incoming.experience : siteData.experience,
      projects: Array.isArray(incoming.projects) ? incoming.projects : siteData.projects,
      services: Array.isArray(incoming.services) ? incoming.services : siteData.services,
      featured: Array.isArray(incoming.featured) ? incoming.featured : siteData.featured,
      activities: Array.isArray(incoming.activities) ? incoming.activities : siteData.activities,
      interests: {
        ...siteData.interests,
        ...(incoming.interests || {}),
        currently: {
          ...(siteData.interests.currently || {}),
          ...((incoming.interests && incoming.interests.currently) || {})
        }
      },
      contact: {
        ...siteData.contact,
        ...(incoming.contact || {})
      }
    };

    return res.json({ message: "Site data saved successfully." });
  } catch (error) {
    console.error("Site data save error:", error);
    return res.status(500).json({ message: "Failed to save site data." });
  }
});

app.post(
  "/api/upload-assets",
  imageUpload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "coverImage", maxCount: 1 }
  ]),
  (req, res) => {
    try {
      const {
        name = "",
        role = "",
        tagline = "",
        headline = "",
        location = "",
        email = "",
        phone = "",
        summary = ""
      } = req.body || {};

      siteData.hero.name = name;
      siteData.hero.role = role;
      siteData.hero.tagline = tagline;
      siteData.hero.headline = headline;
      siteData.hero.location = location;
      siteData.hero.email = email;
      siteData.hero.phone = phone;
      siteData.about.summary = summary;

      if (req.files && req.files.profileImage && req.files.profileImage[0]) {
        siteData.hero.profileImage = req.files.profileImage[0].filename;
      }

      if (req.files && req.files.coverImage && req.files.coverImage[0]) {
        siteData.hero.coverImage = req.files.coverImage[0].filename;
      }

      return res.json({ message: "Hero and images saved successfully." });
    } catch (error) {
      console.error("Upload assets error:", error);
      return res.status(500).json({ message: "Failed to save hero and images." });
    }
  }
);

app.get("/api/cv-status", (req, res) => {
  res.json({
    uploaded: Boolean(uploadedCV.filepath),
    originalname: uploadedCV.originalname || "",
    uploadedAt: uploadedCV.uploadedAt || null,
    hasParsedText: Boolean(parsedCVText)
  });
});

app.get("/api/download-cv", (req, res) => {
  try {
    if (!uploadedCV.filepath || !fs.existsSync(uploadedCV.filepath)) {
      return res.status(404).json({ message: "No CV available for download." });
    }

    return res.download(uploadedCV.filepath, uploadedCV.originalname || "cv.docx");
  } catch (error) {
    console.error("CV download error:", error);
    return res.status(500).json({ message: "Failed to download CV." });
  }
});

app.post("/api/upload-cv", cvUpload.single("cv"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No CV uploaded." });
    }

    const filePath = req.file.path;
    const result = await mammoth.extractRawText({ path: filePath });
    const text = result.value || "";

    parsedCVText = text.trim();
    uploadedCV = {
      filename: req.file.filename,
      originalname: req.file.originalname,
      filepath: filePath,
      uploadedAt: new Date().toISOString()
    };

    const cvFacts = extractQuickCVFacts(parsedCVText);

    if (cvFacts.email) {
      siteData.contact.email = cvFacts.email;
      siteData.hero.email = cvFacts.email;
    }

    if (cvFacts.phone) {
      siteData.contact.phone = cvFacts.phone;
      siteData.hero.phone = cvFacts.phone;
    }

    if (cvFacts.github) {
      siteData.contact.github = cvFacts.github;
    }

    if (cvFacts.linkedin) {
      siteData.contact.linkedin = cvFacts.linkedin;
    }

    return res.json({
      message: "CV uploaded and parsed successfully.",
      preview: shortReply(parsedCVText),
      downloadUrl: "/api/download-cv"
    });
  } catch (error) {
    console.error("CV upload error:", error);
    return res.status(500).json({ message: "Failed to parse CV." });
  }
});

app.post("/api/chat", (req, res) => {
  try {
    const { message } = req.body || {};

    if (!message || !String(message).trim()) {
      return res.json({ reply: "Please type a question." });
    }

    const knowledgeBase = buildKnowledgeBase();
    const matchedAnswer = getRelevantAnswer(message, knowledgeBase);

    if (matchedAnswer) {
      return res.json({
        reply: shortReply(matchedAnswer),
        source: parsedCVText && parsedCVText.includes(matchedAnswer) ? "cv" : "portfolio"
      });
    }

    return res.json({
      reply: shortReply(getFallbackReply(message)),
      source: "fallback"
    });
  } catch (error) {
    console.error("Chat error:", error);
    return res.status(500).json({ reply: "Something went wrong." });
  }
});

app.post("/api/messages", (req, res) => {
  try {
    const { name, email, message } = req.body || {};

    const savedMessage = {
      id: Date.now(),
      name: name || "",
      email: email || "",
      message: message || "",
      createdAt: new Date().toISOString()
    };

    messages.push(savedMessage);

    return res.json({ message: "Message sent successfully." });
  } catch (error) {
    console.error("Message save error:", error);
    return res.status(500).json({ message: "Failed to send message." });
  }
});

app.get("/api/messages", (req, res) => {
  return res.json(messages);
});

app.post("/api/service-request", (req, res) => {
  try {
    const { name, email, service, details } = req.body || {};

    const savedRequest = {
      id: Date.now(),
      name: name || "",
      email: email || "",
      service: service || "",
      details: details || "",
      createdAt: new Date().toISOString()
    };

    serviceRequests.push(savedRequest);

    return res.json({ message: "Service request sent successfully." });
  } catch (error) {
    console.error("Service request error:", error);
    return res.status(500).json({ message: "Failed to send request." });
  }
});

app.get("/api/service-requests", (req, res) => {
  return res.json(serviceRequests);
});

app.use((err, req, res, next) => {
  console.error("Server error:", err);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.message });
  }

  if (err.message) {
    return res.status(400).json({ message: err.message });
  }

  return res.status(500).json({ message: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});