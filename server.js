const express = require("express");
const path = require("path");

const app = express();
const preferredPort = Number(process.env.PORT) || 3000;
const publicDir = path.join(__dirname, "public");

app.use(express.static(publicDir));

app.get("/", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.get("/profile", (req, res) => {
  res.sendFile(path.join(publicDir, "profile.html"));
});

function listen(port) {
  const server = app.listen(port, () => {
    console.log(`Pet Care site is running at http://localhost:${port}`);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE" && !process.env.PORT) {
      console.log(`Port ${port} is in use, trying ${port + 1}...`);
      listen(port + 1);
      return;
    }

    throw error;
  });
}

listen(preferredPort);
