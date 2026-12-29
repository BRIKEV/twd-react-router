// JSON Server middleware: the API dates each comment and keeps the activity log.
module.exports = (req, res, next) => {
  const resource = req.method === "POST" && req.path.replace(/^\/api/, "");

  if (resource === "/comments") {
    req.body.createdAt = new Date().toISOString();
  }

  if (resource === "/comments" || resource === "/todos") {
    res.on("finish", () => {
      if (res.statusCode !== 201) return;
      const saved = res.locals.data;
      const isComment = resource === "/comments";
      req.app.db
        .get("activity")
        .push({
          id: `${resource.slice(1)}-${saved.id}`,
          todoId: isComment ? saved.todoId : saved.id,
          type: isComment ? "comment" : "created",
          text: isComment ? `${saved.author} added a comment` : "Todo created",
          createdAt: saved.createdAt ?? new Date().toISOString(),
        })
        .write();
    });
  }
  next();
};
