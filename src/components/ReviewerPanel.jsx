import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../contexts/AuthContext";

const API_BASE = "http://localhost:8080";

function ReviewerPanel() {
  const { user } = useAuth();
  const reviewerId = user?.id;

  const [projects, setProjects] = useState([]);
  const [rubrics, setRubrics] = useState([]);

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [projectStudents, setProjectStudents] = useState([]);
  const [selectedRubricId, setSelectedRubricId] = useState("");
  const [selectedReviewNumber, setSelectedReviewNumber] = useState("");

  const [scores, setScores] = useState({});
  const [overallComment, setOverallComment] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (reviewerId) {
      fetchProjectsForReviewer(reviewerId);
    } else {
      setProjects([]);
    }
  }, [reviewerId]);

  useEffect(() => {
    if (selectedProjectId) {
      fetchStudentsForProject(selectedProjectId);
    } else {
      setProjectStudents([]);
      setSelectedStudentId("");
    }
  }, [selectedProjectId]);

  async function fetchJson(path, options = {}) {
    setError(null);
    const isMutating = options.method && options.method !== "GET";
    if (isMutating) setLoading(true);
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
      if (isMutating) setLoading(false);
    }
  }

  async function fetchInitialData() {
    const rubricList = await fetchJson("/api/admin/rubrics");
    if (rubricList) setRubrics(rubricList);
  }

  async function fetchProjectsForReviewer(reviewerId) {
    const data = await fetchJson(
      `/api/reviewer/projects?reviewerId=${reviewerId}`
    );
    if (data) setProjects(data);
  }

  async function fetchStudentsForProject(projectId) {
    const data = await fetchJson(
      `/api/admin/projects/${projectId}/students`
    );
    if (data) setProjectStudents(data);
  }

  const selectedRubric = useMemo(
    () => rubrics.find((r) => String(r.id) === String(selectedRubricId)),
    [rubrics, selectedRubricId]
  );

  const selectedProject = useMemo(
    () => projects.find((p) => String(p.id) === String(selectedProjectId)),
    [projects, selectedProjectId]
  );

  const availableRounds = useMemo(() => {
    if (!selectedProject) return [];
    const rounds = [];
    if (selectedProject.review1Active) rounds.push({ value: "R1", label: "Review 1" });
    if (selectedProject.review2Active) rounds.push({ value: "R2", label: "Review 2" });
    if (selectedProject.review3Active) rounds.push({ value: "R3", label: "Review 3" });
    return rounds;
  }, [selectedProject]);

  function handleScoreChange(criterionId, value) {
    setScores((prev) => ({
      ...prev,
      [criterionId]: value,
    }));
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    setSuccessMessage(null);

    if (!reviewerId || !selectedProjectId || !selectedRubricId || !selectedStudentId || !selectedReviewNumber) {
      setError("Please select project, student, review round and rubric.");
      return;
    }

    if (!selectedRubric || !selectedRubric.criteria?.length) {
      setError("Selected rubric has no criteria.");
      return;
    }

    const scorePayload = selectedRubric.criteria.map((c) => ({
      criterionId: c.id,
      score: Number(scores[c.id] ?? 0),
      comment: "",
    }));

    const payload = {
      projectId: Number(selectedProjectId),
      reviewerId: Number(reviewerId),
      rubricId: Number(selectedRubricId),
      studentId: Number(selectedStudentId),
      reviewNumber: selectedReviewNumber,
      overallComment,
      scores: scorePayload,
    };

    const saved = await fetchJson("/api/reviewer/reviews", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (saved) {
      setSuccessMessage(
        `Review saved with total score ${saved.totalScore ?? ""}`.trim()
      );
      setScores({});
      setOverallComment("");
    }
  }

  return (
    <div className="card reviewer-card">
      <h2>Reviewer Panel</h2>
      <p style={{ marginTop: 8, color: "#164166" }}>
        Select a project, student and rubric, then enter marks for each rubric
        criterion to complete the review for that student.
      </p>

      {error && (
        <div
          style={{
            marginTop: 8,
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
      {successMessage && (
        <div
          style={{
            marginTop: 8,
            padding: 8,
            borderRadius: 4,
            backgroundColor: "#e6ffea",
            color: "#0a7a2a",
            fontSize: 13,
          }}
        >
          {successMessage}
        </div>
      )}

      <form
        onSubmit={handleSubmitReview}
        style={{ marginTop: 16, display: "grid", gap: 10 }}
      >
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 13 }}>Project</label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            disabled={!reviewerId}
          >
            <option value="">
              {reviewerId ? "Select project..." : "Login as reviewer first"}
            </option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
                {p.reviewNumber ? ` (${p.reviewNumber})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 13 }}>Student</label>
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            disabled={!selectedProjectId}
          >
            <option value="">
              {selectedProjectId ? "Select student..." : "Select project first"}
            </option>
            {projectStudents.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.rollNumber})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 13 }}>Review Round</label>
          <select
            value={selectedReviewNumber}
            onChange={(e) => setSelectedReviewNumber(e.target.value)}
            disabled={!selectedProjectId || availableRounds.length === 0}
          >
            <option value="">
              {selectedProjectId
                ? availableRounds.length > 0
                  ? "Select review round..."
                  : "No active review round"
                : "Select project first"}
            </option>
            {availableRounds.map((round) => (
              <option key={round.value} value={round.value}>
                {round.label}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 13 }}>Rubric</label>
          <select
            value={selectedRubricId}
            onChange={(e) => setSelectedRubricId(e.target.value)}
          >
            <option value="">Select rubric...</option>
            {rubrics.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        {selectedRubric && (
          <div
            style={{
              marginTop: 8,
              padding: 8,
              borderRadius: 6,
              border: "1px solid #ddd",
            }}
          >
            <div style={{ marginBottom: 6 }}>
              <h4 style={{ margin: 0 }}>Rubric: {selectedRubric.name}</h4>
              {selectedRubric.description && (
                <p
                  style={{
                    fontSize: 12,
                    color: "#555",
                    marginTop: 4,
                    marginBottom: 4,
                  }}
                >
                  {selectedRubric.description}
                </p>
              )}
            </div>

            {selectedRubric.criteria?.length > 0 && (
              <>
                <p style={{ fontSize: 12, color: "#555", marginTop: 4 }}>
                  Enter marks for each criterion (0 to its max score).
                </p>
                <div
                  style={{
                    marginTop: 8,
                    display: "grid",
                    gap: 8,
                  }}
                >
                  {selectedRubric.criteria.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "2fr 1fr",
                        gap: 6,
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>
                          {c.name}
                        </div>
                        {c.description && (
                          <div
                            style={{
                              fontSize: 11,
                              color: "#666",
                              marginTop: 2,
                            }}
                          >
                            {c.description}
                          </div>
                        )}
                        <div style={{ fontSize: 11, color: "#555" }}>
                          Max: {c.maxScore}
                          {c.weightPercentage != null
                            ? `, weight ${c.weightPercentage}%`
                            : ""}
                        </div>
                      </div>
                      <input
                        type="number"
                        min={0}
                        max={c.maxScore}
                        value={scores[c.id] ?? ""}
                        onChange={(e) =>
                          handleScoreChange(c.id, e.target.value || "")
                        }
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 13 }}>Overall Comment (optional)</label>
          <textarea
            value={overallComment}
            onChange={(e) => setOverallComment(e.target.value)}
            rows={3}
          />
        </div>

        <button
          type="submit"
          disabled={
            loading ||
            !selectedProjectId ||
            !selectedStudentId ||
            !selectedRubricId
          }
          style={{ marginTop: 4 }}
        >
          {loading ? "Saving..." : "Submit Review"}
        </button>
      </form>
    </div>
  );
}

export default ReviewerPanel;

