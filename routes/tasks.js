const express = require("express");
const router = express.Router();
const { tasks: db } = require("../database");

// ==============================
// GET /api/tasks - Get all tasks
// ==============================
router.get("/", (req, res) => {
  db.find({}).sort({ createdAt: -1 }).exec((err, tasks) => {
    if (err) return res.status(500)
      .json({ error: "Failed to fetch tasks" });
    res.json(tasks);
  });
});

// ==============================
// GET /api/tasks/:id - Get one task
// ==============================
router.get("/:id", (req, res) => {
  db.findOne({ _id: req.params.id }, (err, task) => {
    if (err) return res.status(500)
      .json({ error: "Database error" });
    if (!task) return res.status(404)
      .json({ error: "Task not found" });
    res.json(task);
  });
});

// ==============================
// POST /api/tasks - Create task
// ==============================
router.post("/", (req, res, next) => {
  const { title, priority } = req.body;

  // Validation
  if (!title || !title.trim()) {
    return res.status(400)
      .json({ error: "Title is required" });
  }

  const newTask = {
    title: title.trim(),
    completed: false,
    priority: priority || "medium",
  };

  db.insert(newTask, (err, task) => {
    if (err) {
      console.error("DB insert error:", err);
      // forward to error handler so we can see stack
      return next(err);
    }
    res.status(201).json(task);
  });
});

// ==============================
// PUT /api/tasks/:id - Update task
// ==============================
router.put("/:id", (req, res) => {
  const { title, completed, priority } = req.body;

  db.findOne({ _id: req.params.id }, (err, task) => {
    if (err) return res.status(500)
      .json({ error: "Failed to find task" });
    if (!task) return res.status(404)
      .json({ error: "Task not found" });

    // Update only the provided fields
    if (title !== undefined) task.title = title;
    if (completed !== undefined) task.completed = completed;
    if (priority !== undefined) task.priority = priority;

    db.update(
      { _id: req.params.id },
      task,
      {},
      (err, numReplaced) => {
        if (err) return res.status(500)
          .json({ error: "Failed to update" });

        // Return the updated task
        db.findOne({ _id: req.params.id }, (err, updatedTask) => {
          if (err) return res.status(500)
            .json({ error: "Failed to fetch updated task" });
          res.json(updatedTask);
        });
      }
    );
  });
});

// ==============================
// DELETE /api/tasks/:id - Delete task
// ==============================
router.delete("/:id", (req, res) => {
  db.findOne({ _id: req.params.id }, (err, task) => {
    if (err) return res.status(500)
      .json({ error: "Database error" });
    if (!task) return res.status(404)
      .json({ error: "Task not found" });

    db.remove({ _id: req.params.id }, (err, numRemoved) => {
      if (err) return res.status(500)
        .json({ error: "Failed to delete" });
      res.json({ message: "Task deleted", _id: req.params.id });
    });
  });
});

module.exports = router;