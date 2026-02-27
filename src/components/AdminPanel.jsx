import React, { useEffect, useState } from "react";

const API_BASE = "http://localhost:8080";

function AdminPanel() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [summary, setSummary] = useState(null);

  const [students, setStudents] = useState([]);
  const [projects, setProjects] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [rubrics, setRubrics] = useState([]);
  const [assignmentProjectId, setAssignmentProjectId] = useState("");
  const [assignmentStudentId, setAssignmentStudentId] = useState("");

  const [studentCsv, setStudentCsv] = useState(null);
  const [projectCsv, setProjectCsv] = useState(null);
  const [reviewerCsv, setReviewerCsv] = useState(null);
  const [mappingCsv, setMappingCsv] = useState(null);
  const [reviewSummaries, setReviewSummaries] = useState([]);

  const [studentForm, setStudentForm] = useState({
    name: "",
    email: "",
    rollNumber: "",
  });

  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    reviewNumber: "",
  });

  const [windowForm, setWindowForm] = useState({
    projectId: "",
    reviewNumber: "R1",
    startIso: "",
    endIso: "",
  });

  const [reviewerForm, setReviewerForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
  });

  const [rubricForm, setRubricForm] = useState({
    name: "",
    description: "",
  });

  const [selectedRubricId, setSelectedRubricId] = useState("");
  const [criterionForm, setCriterionForm] = useState({
    name: "",
    description: "",
    maxScore: "",
    weightPercentage: "",
  });

  useEffect(() => {
    if (activeTab === "dashboard") {
      fetchSummary();
    } else if (activeTab === "students") {
      fetchStudents();
    } else if (activeTab === "projects") {
      fetchProjects();
    } else if (activeTab === "reviewers") {
      fetchReviewers();
    } else if (activeTab === "rubrics") {
      fetchRubrics();
    } else if (activeTab === "reports") {
      fetchReviewSummaries();
    }
  }, [activeTab]);

  async function fetchJson(path, options = {}) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed with ${res.status}`);
      }
      const isJson = res.headers
        .get("content-type")
        ?.includes("application/json");
      return isJson ? await res.json() : null;
    } catch (e) {
      setError(e.message);
      console.error(e);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function uploadCsv(path, file) {
    setError(null);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Upload failed with ${res.status}`);
      }
      const isJson = res.headers
        .get("content-type")
        ?.includes("application/json");
      return isJson ? await res.json() : null;
    } catch (e) {
      setError(e.message);
      console.error(e);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function fetchSummary() {
    const data = await fetchJson("/api/admin/dashboard/summary");
    if (data) setSummary(data);
  }

  async function fetchStudents() {
    const data = await fetchJson("/api/admin/students");
    if (data) setStudents(data);
  }

  async function fetchProjects() {
    const data = await fetchJson("/api/admin/projects");
    if (data) setProjects(data);
  }

  async function fetchReviewers() {
    const data = await fetchJson("/api/admin/reviewers");
    if (data) setReviewers(data);
  }

  async function fetchRubrics() {
    const data = await fetchJson("/api/admin/rubrics");
    if (data) setRubrics(data);
  }

  async function fetchReviewSummaries() {
    const data = await fetchJson("/api/admin/reviews/summary");
    if (data) setReviewSummaries(data);
  }

  async function handleAssignStudentToProject(e) {
    e.preventDefault();
    if (!assignmentProjectId || !assignmentStudentId) {
      setError("Select both project and student to assign.");
      return;
    }
    const projectId = Number(assignmentProjectId);
    const studentId = Number(assignmentStudentId);
    await fetchJson(`/api/admin/projects/${projectId}/students/${studentId}`, {
      method: "POST",
    });
    setAssignmentProjectId("");
    setAssignmentStudentId("");
    fetchProjects();
  }

  async function handleUpdateReviewWindow(e) {
    e.preventDefault();
    if (!windowForm.projectId || !windowForm.startIso || !windowForm.endIso) {
      setError("Select project and enter start/end time.");
      return;
    }
    const body = {
      reviewNumber: windowForm.reviewNumber,
      startIso: windowForm.startIso,
      endIso: windowForm.endIso,
    };
    await fetchJson(
      `/api/admin/projects/${windowForm.projectId}/review-window`,
      {
        method: "POST",
        body: JSON.stringify(body),
      }
    );
    fetchProjects();
  }

  async function handleCreateStudent(e) {
    e.preventDefault();
    const created = await fetchJson("/api/admin/students", {
      method: "POST",
      body: JSON.stringify(studentForm),
    });
    if (created) {
      setStudentForm({ name: "", email: "", rollNumber: "" });
      fetchStudents();
    }
  }

  async function handleCreateProject(e) {
    e.preventDefault();
    const created = await fetchJson("/api/admin/projects", {
      method: "POST",
      body: JSON.stringify(projectForm),
    });
    if (created) {
      setProjectForm({ title: "", description: "", reviewNumber: "" });
      fetchProjects();
    }
  }

  async function handleCreateReviewer(e) {
    e.preventDefault();
    const created = await fetchJson("/api/admin/reviewers", {
      method: "POST",
      body: JSON.stringify(reviewerForm),
    });
    if (created) {
      setReviewerForm({ name: "", email: "", username: "", password: "" });
      fetchReviewers();
    }
  }

  async function handleCreateRubric(e) {
    e.preventDefault();
    const created = await fetchJson("/api/admin/rubrics", {
      method: "POST",
      body: JSON.stringify(rubricForm),
    });
    if (created) {
      setRubricForm({ name: "", description: "" });
      fetchRubrics();
    }
  }

  async function handleAddCriterion(e) {
    e.preventDefault();
    if (!selectedRubricId) {
      setError("Please select a rubric first.");
      return;
    }
    const payload = {
      ...criterionForm,
      maxScore: Number(criterionForm.maxScore),
      weightPercentage: criterionForm.weightPercentage
        ? Number(criterionForm.weightPercentage)
        : null,
    };
    const created = await fetchJson(
      `/api/admin/rubrics/${selectedRubricId}/criteria`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    if (created) {
      setCriterionForm({
        name: "",
        description: "",
        maxScore: "",
        weightPercentage: "",
      });
      fetchRubrics();
    }
  }

  function renderTabs() {
    const tabs = [
      { id: "dashboard", label: "Dashboard" },
      { id: "students", label: "Students" },
      { id: "projects", label: "Projects" },
      { id: "reviewers", label: "Reviewers" },
      { id: "rubrics", label: "Rubrics" },
      { id: "imports", label: "Import CSV" },
      { id: "reports", label: "Marks Report" },
    ];

    return (
      <div style={{ marginBottom: 16, display: "flex", gap: 8 }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "6px 12px",
              borderRadius: 4,
              border:
                activeTab === tab.id
                  ? "2px solid #164166"
                  : "1px solid #ccc",
              backgroundColor:
                activeTab === tab.id ? "#164166" : "rgba(255,255,255,0.9)",
              color: activeTab === tab.id ? "white" : "#164166",
              fontWeight: activeTab === tab.id ? 600 : 500,
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
    );
  }

  function renderDashboard() {
    return (
      <div>
        <h3>Admin Dashboard</h3>
        <p style={{ marginTop: 8, color: "#555" }}>
          High-level summary of your student project review data.
        </p>
        {summary && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: 12,
              marginTop: 16,
            }}
          >
            <SummaryCard label="Students" value={summary.studentCount} />
            <SummaryCard label="Projects" value={summary.projectCount} />
            <SummaryCard label="Reviewers" value={summary.reviewerCount} />
            <SummaryCard label="Rubrics" value={summary.rubricCount} />
            <SummaryCard label="Reviews" value={summary.reviewCount} />
          </div>
        )}
      </div>
    );
  }

  function renderStudents() {
    return (
      <div>
        <h3>Students</h3>
        <div
          style={{
            marginTop: 12,
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1.2fr)",
            gap: 24,
            alignItems: "flex-start",
          }}
        >
          <form onSubmit={handleCreateStudent} style={{ display: "grid", gap: 8 }}>
            <input
              placeholder="Name"
              value={studentForm.name}
              onChange={(e) =>
                setStudentForm({ ...studentForm, name: e.target.value })
              }
            />
            <input
              placeholder="Email"
              value={studentForm.email}
              onChange={(e) =>
                setStudentForm({ ...studentForm, email: e.target.value })
              }
            />
            <input
              placeholder="Roll Number"
              value={studentForm.rollNumber}
              onChange={(e) =>
                setStudentForm({ ...studentForm, rollNumber: e.target.value })
              }
            />
            <button type="submit">Add Student</button>
          </form>

          <div>
            <h4 style={{ marginTop: 0 }}>Existing Students</h4>
            <div
              style={{
                maxHeight: 260,
                overflow: "auto",
                border: "1px solid #e0e0e0",
                borderRadius: 6,
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 12,
                }}
              >
                <thead
                  style={{ position: "sticky", top: 0, background: "#f5f7fb" }}
                >
                  <tr>
                    <th style={thStyle}>Name</th>
                    <th style={thStyle}>Roll Number</th>
                    <th style={thStyle}>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id}>
                      <td style={tdStyle}>{s.name}</td>
                      <td style={tdStyle}>{s.rollNumber}</td>
                      <td style={tdStyle}>{s.email}</td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td style={tdStyle} colSpan={3}>
                        No students yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderProjects() {
    return (
      <div>
        <h3>Projects</h3>
        <div
          style={{
            marginTop: 12,
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1.2fr)",
            gap: 24,
            alignItems: "flex-start",
          }}
        >
          <form onSubmit={handleCreateProject} style={{ display: "grid", gap: 8 }}>
            <input
              placeholder="Title"
              value={projectForm.title}
              onChange={(e) =>
                setProjectForm({ ...projectForm, title: e.target.value })
              }
            />
            <textarea
              placeholder="Description"
              value={projectForm.description}
              onChange={(e) =>
                setProjectForm({ ...projectForm, description: e.target.value })
              }
            />
            <input
              placeholder="Review Number (e.g. R1, R2)"
              value={projectForm.reviewNumber}
              onChange={(e) =>
                setProjectForm({
                  ...projectForm,
                  reviewNumber: e.target.value,
                })
              }
            />
            <button type="submit">Add Project</button>
          </form>

          <div>
            <h4 style={{ marginTop: 0 }}>Existing Projects</h4>
            <div
              style={{
                maxHeight: 220,
                overflow: "auto",
                border: "1px solid #e0e0e0",
                borderRadius: 6,
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 12,
                }}
              >
                <thead
                  style={{ position: "sticky", top: 0, background: "#f5f7fb" }}
                >
                  <tr>
                    <th style={thStyle}>Title</th>
                    <th style={thStyle}>Review Label</th>
                    <th style={thStyle}>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td style={tdStyle}>{p.title}</td>
                      <td style={tdStyle}>{p.reviewNumber || "-"}</td>
                      <td style={tdStyle}>{p.description || "-"}</td>
                    </tr>
                  ))}
                  {projects.length === 0 && (
                    <tr>
                      <td style={tdStyle} colSpan={3}>
                        No projects yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <h4 style={{ marginTop: 20 }}>Assign Student to Project</h4>
            <form
              onSubmit={handleAssignStudentToProject}
              style={{ marginTop: 8, display: "grid", gap: 8 }}
            >
              <select
                value={assignmentProjectId}
                onChange={(e) => setAssignmentProjectId(e.target.value)}
              >
                <option value="">Select project...</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} (ID {p.id}
                    {p.reviewNumber ? ` / ${p.reviewNumber}` : ""})
                  </option>
                ))}
              </select>
              <select
                value={assignmentStudentId}
                onChange={(e) => setAssignmentStudentId(e.target.value)}
              >
                <option value="">Select student...</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.rollNumber})
                  </option>
                ))}
              </select>
              <button type="submit">Assign</button>
            </form>

            <h4 style={{ marginTop: 20 }}>Configure Review Window</h4>
            <form
              onSubmit={handleUpdateReviewWindow}
              style={{ marginTop: 8, display: "grid", gap: 8 }}
            >
              <select
                value={windowForm.projectId}
                onChange={(e) =>
                  setWindowForm({ ...windowForm, projectId: e.target.value })
                }
              >
                <option value="">Select project...</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} (ID {p.id}
                    {p.reviewNumber ? ` / ${p.reviewNumber}` : ""})
                  </option>
                ))}
              </select>
              <select
                value={windowForm.reviewNumber}
                onChange={(e) =>
                  setWindowForm({
                    ...windowForm,
                    reviewNumber: e.target.value,
                  })
                }
              >
                <option value="R1">Review 1 (R1)</option>
                <option value="R2">Review 2 (R2)</option>
                <option value="R3">Review 3 (R3)</option>
              </select>
              <input
                type="datetime-local"
                value={windowForm.startIso}
                onChange={(e) =>
                  setWindowForm({ ...windowForm, startIso: e.target.value })
                }
              />
              <input
                type="datetime-local"
                value={windowForm.endIso}
                onChange={(e) =>
                  setWindowForm({ ...windowForm, endIso: e.target.value })
                }
              />
              <button type="submit">Save Window</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  function renderReviewers() {
    return (
      <div>
        <h3>Reviewers</h3>
        <div
          style={{
            marginTop: 12,
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1.2fr)",
            gap: 24,
            alignItems: "flex-start",
          }}
        >
          <form
            onSubmit={handleCreateReviewer}
            style={{ display: "grid", gap: 8 }}
          >
            <input
              placeholder="Name"
              value={reviewerForm.name}
              onChange={(e) =>
                setReviewerForm({ ...reviewerForm, name: e.target.value })
              }
            />
            <input
              placeholder="Email"
              value={reviewerForm.email}
              onChange={(e) =>
                setReviewerForm({ ...reviewerForm, email: e.target.value })
              }
            />
            <input
              placeholder="Login Username"
              value={reviewerForm.username}
              onChange={(e) =>
                setReviewerForm({ ...reviewerForm, username: e.target.value })
              }
            />
            <input
              type="password"
              placeholder="Initial Password"
              value={reviewerForm.password}
              onChange={(e) =>
                setReviewerForm({ ...reviewerForm, password: e.target.value })
              }
            />
            <button type="submit">Add Reviewer</button>
          </form>

          <div>
            <h4 style={{ marginTop: 0 }}>Existing Reviewers</h4>
            <ul style={{ maxHeight: 260, overflow: "auto", paddingLeft: 18 }}>
              {reviewers.map((r) => (
                <li key={r.id}>
                  {r.name} - {r.email} (user: {r.username})
                </li>
              ))}
              {reviewers.length === 0 && <li>No reviewers yet.</li>}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  function renderRubrics() {
    return (
      <div>
        <h3>Rubrics & Criteria</h3>
        <form
          onSubmit={handleCreateRubric}
          style={{ marginTop: 12, display: "grid", gap: 8 }}
        >
          <input
            placeholder="Rubric Name"
            value={rubricForm.name}
            onChange={(e) =>
              setRubricForm({ ...rubricForm, name: e.target.value })
            }
          />
          <textarea
            placeholder="Description"
            value={rubricForm.description}
            onChange={(e) =>
              setRubricForm({ ...rubricForm, description: e.target.value })
            }
          />
          <button type="submit">Create Rubric</button>
        </form>

        <div style={{ marginTop: 24 }}>
          <h4>Add Criterion to Rubric</h4>
          <select
            value={selectedRubricId}
            onChange={(e) => setSelectedRubricId(e.target.value)}
            style={{ marginTop: 8 }}
          >
            <option value="">Select rubric...</option>
            {rubrics.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <form
            onSubmit={handleAddCriterion}
            style={{ marginTop: 12, display: "grid", gap: 8 }}
          >
            <input
              placeholder="Criterion Name"
              value={criterionForm.name}
              onChange={(e) =>
                setCriterionForm({ ...criterionForm, name: e.target.value })
              }
            />
            <textarea
              placeholder="Description"
              value={criterionForm.description}
              onChange={(e) =>
                setCriterionForm({
                  ...criterionForm,
                  description: e.target.value,
                })
              }
            />
            <input
              type="number"
              placeholder="Max Score"
              value={criterionForm.maxScore}
              onChange={(e) =>
                setCriterionForm({
                  ...criterionForm,
                  maxScore: e.target.value,
                })
              }
            />
            <input
              type="number"
              placeholder="Weight (%) (optional)"
              value={criterionForm.weightPercentage}
              onChange={(e) =>
                setCriterionForm({
                  ...criterionForm,
                  weightPercentage: e.target.value,
                })
              }
            />
            <button type="submit">Add Criterion</button>
          </form>
        </div>

        <h4 style={{ marginTop: 24 }}>Existing Rubrics</h4>
        <div
          style={{
            maxHeight: 260,
            overflow: "auto",
            marginTop: 8,
          }}
        >
          {rubrics.map((r) => (
            <div
              key={r.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: 4,
                padding: 8,
                marginBottom: 8,
              }}
            >
              <b>{r.name}</b>
              {r.description && <p style={{ marginTop: 4 }}>{r.description}</p>}
              <ul style={{ paddingLeft: 18, marginTop: 4 }}>
                {r.criteria?.map((c) => (
                  <li key={c.id}>
                    {c.name} (max {c.maxScore}
                    {c.weightPercentage != null
                      ? `, weight ${c.weightPercentage}%`
                      : ""}
                    )
                  </li>
                ))}
                {(!r.criteria || r.criteria.length === 0) && (
                  <li>No criteria yet.</li>
                )}
              </ul>
            </div>
          ))}
          {rubrics.length === 0 && <p>No rubrics yet.</p>}
        </div>
      </div>
    );
  }

  async function handleUploadStudentsCsv(e) {
    e.preventDefault();
    if (!studentCsv) {
      setError("Please choose a student CSV file.");
      return;
    }
    await uploadCsv("/api/admin/import/students", studentCsv);
    setStudentCsv(null);
    fetchStudents();
  }

  async function handleUploadProjectsCsv(e) {
    e.preventDefault();
    if (!projectCsv) {
      setError("Please choose a project CSV file.");
      return;
    }
    await uploadCsv("/api/admin/import/projects", projectCsv);
    setProjectCsv(null);
    fetchProjects();
  }

  async function handleUploadReviewersCsv(e) {
    e.preventDefault();
    if (!reviewerCsv) {
      setError("Please choose a reviewer CSV file.");
      return;
    }
    await uploadCsv("/api/admin/import/reviewers", reviewerCsv);
    setReviewerCsv(null);
    fetchReviewers();
  }

  async function handleUploadMappingsCsv(e) {
    e.preventDefault();
    if (!mappingCsv) {
      setError("Please choose a mapping CSV file.");
      return;
    }
    await uploadCsv("/api/admin/import/project-students", mappingCsv);
    setMappingCsv(null);
    fetchProjects();
  }

  function renderImports() {
    return (
      <div>
        <h3>Bulk Import from CSV</h3>
        <p style={{ marginTop: 6, color: "#555", fontSize: 13 }}>
          Upload CSV files to create students, projects, reviewers and
          student–project mappings in bulk.
        </p>

        <section style={{ marginTop: 16 }}>
          <h4>Students</h4>
          <p style={{ fontSize: 12, color: "#555", marginTop: 4 }}>
            Expected headers: <b>name, email, rollNumber</b>
          </p>
          <form
            onSubmit={handleUploadStudentsCsv}
            style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6 }}
          >
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setStudentCsv(e.target.files?.[0] || null)}
            />
            <button type="submit">Upload</button>
          </form>
        </section>

        <section style={{ marginTop: 18 }}>
          <h4>Projects</h4>
          <p style={{ fontSize: 12, color: "#555", marginTop: 4 }}>
            Expected headers: <b>title, description, reviewNumber</b>
          </p>
          <form
            onSubmit={handleUploadProjectsCsv}
            style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6 }}
          >
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setProjectCsv(e.target.files?.[0] || null)}
            />
            <button type="submit">Upload</button>
          </form>
        </section>

        <section style={{ marginTop: 18 }}>
          <h4>Reviewers</h4>
          <p style={{ fontSize: 12, color: "#555", marginTop: 4 }}>
            Expected headers: <b>name, email, username, password</b>
          </p>
          <form
            onSubmit={handleUploadReviewersCsv}
            style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6 }}
          >
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setReviewerCsv(e.target.files?.[0] || null)}
            />
            <button type="submit">Upload</button>
          </form>
        </section>

        <section style={{ marginTop: 18 }}>
          <h4>Student–Project Mapping</h4>
          <p style={{ fontSize: 12, color: "#555", marginTop: 4 }}>
            Expected headers: <b>projectTitle, studentRollNumber</b>
          </p>
          <form
            onSubmit={handleUploadMappingsCsv}
            style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6 }}
          >
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setMappingCsv(e.target.files?.[0] || null)}
            />
            <button type="submit">Upload</button>
          </form>
        </section>
      </div>
    );
  }

  function renderReports() {
    return (
      <div>
        <h3>Student Marks (All Reviews)</h3>
        <p style={{ marginTop: 6, color: "#555", fontSize: 13 }}>
          View all submitted reviews with total marks per student and download
          as CSV.
        </p>
        <button
          type="button"
          style={{ marginTop: 12, marginBottom: 12 }}
          onClick={() =>
            window.open(`${API_BASE}/api/admin/reviews/export`, "_blank")
          }
        >
          Download CSV
        </button>

        <div
          style={{
            maxHeight: 260,
            overflow: "auto",
            border: "1px solid #e0e0e0",
            borderRadius: 6,
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 12,
            }}
          >
            <thead style={{ position: "sticky", top: 0, background: "#f5f7fb" }}>
              <tr>
                <th style={thStyle}>Student</th>
                <th style={thStyle}>Roll</th>
                <th style={thStyle}>Project</th>
                <th style={thStyle}>Review #</th>
                <th style={thStyle}>Reviewer</th>
                <th style={thStyle}>Rubric</th>
                <th style={thStyle}>Total Score</th>
                <th style={thStyle}>Date</th>
              </tr>
            </thead>
            <tbody>
              {reviewSummaries.map((r) => (
                <tr key={r.reviewId}>
                  <td style={tdStyle}>{r.studentName || "-"}</td>
                  <td style={tdStyle}>{r.studentRollNumber || "-"}</td>
                  <td style={tdStyle}>{r.projectTitle || "-"}</td>
                  <td style={tdStyle}>{r.projectReviewNumber || "-"}</td>
                  <td style={tdStyle}>{r.reviewerName || "-"}</td>
                  <td style={tdStyle}>{r.rubricName || "-"}</td>
                  <td style={tdStyle}>{r.totalScore ?? "-"}</td>
                  <td style={tdStyle}>
                    {r.reviewDate ? r.reviewDate.replace("T", " ") : "-"}
                  </td>
                </tr>
              ))}
              {reviewSummaries.length === 0 && (
                <tr>
                  <td style={tdStyle} colSpan={8}>
                    No reviews yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  let content = null;
  if (activeTab === "dashboard") content = renderDashboard();
  if (activeTab === "students") content = renderStudents();
  if (activeTab === "projects") content = renderProjects();
  if (activeTab === "reviewers") content = renderReviewers();
  if (activeTab === "rubrics") content = renderRubrics();
  if (activeTab === "imports") content = renderImports();
  if (activeTab === "reports") content = renderReports();

  return (
    <div className="card admin-card">
      <h2>Admin Panel</h2>
      <p style={{ marginTop: 8, color: "#164166" }}>
        Manage students, projects, reviewers, rubrics and overall review
        dashboard.
      </p>

      {renderTabs()}

      {error && (
        <div
          style={{
            marginBottom: 12,
            padding: 8,
            borderRadius: 4,
            backgroundColor: "#ffe6e6",
            color: "#a00",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}
      {loading && (
        <p style={{ fontSize: 13, color: "#555" }}>Loading, please wait...</p>
      )}

      <div style={{ marginTop: 8 }}>{content}</div>
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div
      style={{
        borderRadius: 6,
        padding: 10,
        background:
          "linear-gradient(135deg, rgba(22,65,102,0.9), rgba(22,65,102,0.7))",
        color: "white",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 12, opacity: 0.9 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{value}</div>
    </div>
  );
}

const thStyle = {
  padding: "6px 8px",
  borderBottom: "1px solid #e0e0e0",
  textAlign: "left",
  fontWeight: 600,
  color: "#164166",
};

const tdStyle = {
  padding: "6px 8px",
  borderBottom: "1px solid #f0f0f0",
  color: "#333",
};

export default AdminPanel;
